import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { getEnvConfig } from "./config";

async function bootstrap(): Promise<void> {
  const config = getEnvConfig();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: config.frontendOrigin,
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
    }),
  );

  await app.listen(config.port);
}

void bootstrap();
