import {postScheme} from 'scheme/demo';
import {z} from 'zod';

type Post = z.infer<typeof postScheme>;

export type {Post};
