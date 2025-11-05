import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as compression from 'compression';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());
  app.use(compression());

  // CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGINS')?.split(',') || '*',
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger API documentation
  if (configService.get('ENABLE_API_DOCS') !== 'false') {
    const config = new DocumentBuilder()
      .setTitle('PandaDoc Clone API')
      .setDescription('Document management and e-signature platform API')
      .setVersion('1.0')
      .addBearerAuth()
      .addTag('auth', 'Authentication endpoints')
      .addTag('users', 'User management')
      .addTag('documents', 'Document operations')
      .addTag('templates', 'Template management')
      .addTag('signatures', 'E-signature functionality')
      .addTag('forms', 'Form builder and submissions')
      .addTag('cpq', 'CPQ - Catalog, Pricing, Quotes')
      .addTag('payments', 'Payment processing')
      .addTag('approvals', 'Approval workflows')
      .addTag('webhooks', 'Webhook management')
      .addTag('integrations', 'External integrations')
      .addTag('analytics', 'Analytics and reporting')
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api-docs', app, document);
  }

  // Start server
  const port = configService.get('PORT') || 3001;
  await app.listen(port);

  console.log(`
    ╔══════════════════════════════════════════════════╗
    ║                                                  ║
    ║   🚀 PandaDoc Clone API Server                  ║
    ║                                                  ║
    ║   Server: http://localhost:${port}                    ║
    ║   API Docs: http://localhost:${port}/api-docs        ║
    ║   Environment: ${configService.get('NODE_ENV')}                   ║
    ║                                                  ║
    ╚══════════════════════════════════════════════════╝
  `);
}

bootstrap();
