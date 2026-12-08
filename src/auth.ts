import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { createAuthMiddleware } from 'better-auth/api'
import { nextCookies } from 'better-auth/next-js'
import { socialProviders } from './auth-providers'
import { beforePublicSignIn } from './auth-public-device'
import { sessionOptions } from './auth-session'
import prisma from '@/clients/prisma'

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: 'postgresql' }),
  socialProviders: socialProviders(),
  session: sessionOptions(),
  // A public device's sign-in asks Discord and Google for their screens (ROADMAP item 140). As read
  // in Better Auth 1.7.7: options' hooks match every path and run before plugins'
  // (api/dispatch.mjs, getHooks), with the endpoint's path and the body parsed but not yet checked;
  // the context a hook returns is merged over the request's, its values winning, before the
  // endpoint checks the body (runBeforeHooks, dispatchAuthEndpoint); and the sign-in passes
  // `additionalParams` to the provider's address after the provider's own prompt, which it
  // replaces (api/routes/sign-in.mjs, signInSocial; and @better-auth/core's
  // oauth2/create-authorization-url.mjs).
  hooks: { before: createAuthMiddleware(beforePublicSignIn) },
  // nextCookies must stay the last plugin
  plugins: [nextCookies()],
})
