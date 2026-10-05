import { Controller, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';

// Catalog of services/widgets exposed by the server.
// Add new services here as we implement them.
const SERVICES = [
  {

  },
];

@Controller()
export class AboutController {
  @Get('about.json')
  getAbout(@Req() req: Request, @Res() res: Response) {
    const data = {
      client: {
        // Express returns IPv4 as "::ffff:x.x.x.x", keep only the IPv4 part
        host: req.ip?.replace('::ffff:', ''),
      },
      server: {
        current_time: Math.floor(Date.now() / 1000),
        services: SERVICES,
      },
    };
  
    res.type('application/json').send(JSON.stringify(data, null, 2));
  }
}