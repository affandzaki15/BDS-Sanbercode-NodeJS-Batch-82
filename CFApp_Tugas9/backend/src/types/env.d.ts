import type { IUserDocument } from '../models/user.model.js';
import type { ICampaignDocument } from '../models/campaign.model.js';

declare global {
  namespace Express {
    interface Request {
      user?: IUserDocument;
      campaign?: ICampaignDocument;
    }
  }

  namespace NodeJS {
    interface ProcessEnv {
      PORT?: string;
      MONGO_URI: string;
      JWT_SECRET: string;
    }
  }
}

export {};
