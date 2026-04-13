import { BadRequestException, Controller, Headers, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import { createHmac } from 'crypto';

@Controller('line')
export class LineController {
  @Post('webhook')
  verifyWebhook(@Req() req: Request, @Headers('x-line-signature') signature?: string) {
    const secret = process.env.LINE_CHANNEL_SECRET;
    if (!secret || !signature) {
      throw new BadRequestException('Missing LINE secret or signature');
    }

    const rawBody = req.body instanceof Buffer ? req.body : Buffer.from(JSON.stringify(req.body ?? {}));
    const expected = createHmac('sha256', secret).update(rawBody).digest('base64');

    if (expected !== signature) {
      throw new BadRequestException('Invalid LINE signature');
    }

    return { ok: true };
  }
}
