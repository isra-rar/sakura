import {
  BadRequestException,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const configService = app.get(ConfigService);

  app.use(json({ limit: '3mb' }));
  app.use(urlencoded({ extended: true, limit: '3mb' }));
  app.use(helmet());
  app.setGlobalPrefix('api');
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      forbidUnknownValues: false,
      exceptionFactory: (errors) => {
        const messages = errors
          .flatMap((error) => Object.values(error.constraints ?? {}))
          .filter(Boolean);
        return new BadRequestException(
          messages.length > 0
            ? messages.join(' ')
            : 'Dados inválidos. Verifique os campos enviados.',
        );
      },
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  const corsOrigin = configService.get<string>('CORS_ORIGIN');
  const corsOrigins = (corsOrigin ?? 'http://localhost:3001')
    .split(',')
    .map((origin) => origin.trim());
  const ngrokOriginPattern = /^https:\/\/[a-z0-9-]+\.(ngrok-free\.app|ngrok\.app|ngrok\.io)$/;
  app.enableCors({
    origin: (origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
      if (!origin || corsOrigins.includes(origin) || ngrokOriginPattern.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origem não permitida por CORS: ${origin}`), false);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: false,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Metodo Sakura API')
    .setDescription('API do Metodo Sakura')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  const configuredPort = Number(configService.get<string>('PORT'));
  const port = Number.isNaN(configuredPort) ? 3000 : configuredPort;
  await app.listen(port);
}

void bootstrap();
