import mongoose, { type Document, type Model } from 'mongoose';

export interface IGame {
  title: string;
  gameplay: string;
  genre: string;
  publisher: string;
}

export interface IGameDocument extends IGame, Document {}

const gameSchema = new mongoose.Schema<IGameDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title wajib diisi'],
      trim: true
    },
    gameplay: {
      type: String,
      required: [true, 'Gameplay wajib diisi'],
      trim: true
    },
    genre: {
      type: String,
      required: [true, 'Genre wajib diisi'],
      trim: true
    },
    publisher: {
      type: String,
      required: [true, 'Publisher wajib diisi'],
      trim: true
    }
  },
  { timestamps: true }
);

const Game: Model<IGameDocument> = mongoose.model<IGameDocument>(
  'Game',
  gameSchema
);

export default Game;
