import {z} from 'zod';

const postScheme = z.object({
  body: z.string(),
  id: z.number(),
  title: z.string(),
  userId: z.number(),
});

const postResponseScheme = z.array(postScheme);

const postErrorScheme = z.object({
  body: z.string(),
  id: z.number(),
  title: z.string(),
  userId: z.number(),
  wrongField: z.string(),
});

export {postErrorScheme, postResponseScheme, postScheme};
