import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { PdfService } from '../pdf/pdf.service';
import { RegistrationsService } from '../registrations/registrations.service';

@Controller('admin')
export class AdminController {
  constructor(
    private readonly authService: AuthService,
    private readonly pdfService: PdfService,
    private readonly registrationsService: RegistrationsService,
  ) {}

  @Post('login')
  login(@Body() body: { username: string; password: string }) {
    const username = process.env.ADMIN_USERNAME || 'admin';
    const password = process.env.ADMIN_PASSWORD || 'change-me';
    if (body.username !== username || body.password !== password) {
      throw new UnauthorizedException('Invalid admin credentials');
    }
    return { token: this.authService.signToken(username, 'admin', 3600) };
  }

  @Get('registrations')
  async list(@Headers('authorization') authorization: string | undefined) {
    this.assertAdmin(authorization);
    return this.registrationsService.list();
  }

  @Get('registrations/:id')
  async detail(
    @Param('id') id: string,
    @Headers('authorization') authorization: string | undefined,
  ) {
    this.assertAdmin(authorization);
    return this.registrationsService.getPublicById(id);
  }

  @Get('registrations/:id/tag.pdf')
  async tagPdf(
    @Param('id') id: string,
    @Headers('authorization') authorization: string | undefined,
    @Res() response: Response,
  ) {
    this.assertAdmin(authorization);
    const registration = await this.registrationsService.getPublicById(id);
    const pdf = this.pdfService.createNameTag(registration);
    response.setHeader('Content-Type', 'application/pdf');
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${registration.referenceCode}-tag.pdf"`,
    );
    response.send(pdf);
  }

  private assertAdmin(authorization: string | undefined) {
    const token = this.authService.extractBearer(authorization);
    this.authService.verifyToken(token, 'admin');
  }
}
