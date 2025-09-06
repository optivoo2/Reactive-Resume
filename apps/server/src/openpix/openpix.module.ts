import { Module } from "@nestjs/common";

import { CreditsModule } from "@/server/credits/credits.module";

import { OpenPixController } from "./openpix.controller";
import { OpenPixService } from "./openpix.service";

@Module({
  imports: [CreditsModule],
  providers: [OpenPixService],
  controllers: [OpenPixController],
  exports: [OpenPixService],
})
export class OpenPixModule {}
