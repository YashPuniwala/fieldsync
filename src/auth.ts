import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import type { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id?: string;
    role: string;
    companyId: string | null;
  }

  interface Session extends DefaultSession {
    user: {
      id: string;
      role: string;
      companyId: string | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    companyId: string | null;
  }
}

const customAdapter: any = {
  getUser: async (id: string) => {
    return prisma.user.findUnique({ where: { id } });
  },

  getUserByEmail: async (email: string) => {
    return prisma.user.findUnique({ where: { email } });
  },

  getUserByAccount: async ({ provider, providerAccountId }: { provider: string; providerAccountId: string }) => {
    const account = await prisma.account.findUnique({
      where: {
        provider_providerAccountId: {
          provider,
          providerAccountId,
        },
      },
      include: { user: true },
    });
    return account?.user ?? null;
  },

  createUser: async (user: any) => {
    const existingUser = await prisma.user.findUnique({
      where: { email: user.email },
    });

    if (existingUser) {
      return prisma.user.update({
        where: { id: existingUser.id },
        data: {
          name: user.name || existingUser.name,
          emailVerified: true,
          lastLoginAt: new Date(),
        },
      });
    }

    return prisma.user.create({
      data: {
        email: user.email,
        name: user.name || "Google User",
        role: "CUSTOMER",
        emailVerified: true,
        lastLoginAt: new Date(),
      },
    });
  },

  updateUser: async (user: any) => {
    const { id, ...data } = user;
    return prisma.user.update({
      where: { id },
      data: {
        name: data.name,
        email: data.email,
      },
    });
  },

  linkAccount: async (account: any) => {
    return prisma.account.create({
      data: {
        userId: account.userId,
        type: account.type,
        provider: account.provider,
        providerAccountId: account.providerAccountId,
        refresh_token: account.refresh_token,
        access_token: account.access_token,
        expires_at: account.expires_at,
        token_type: account.token_type,
        scope: account.scope,
        id_token: account.id_token,
        session_state: account.session_state,
      },
    });
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET || process.env.JWT_SECRET || "some-default-fallback-secret-for-development",
  adapter: customAdapter,
  session: {
    strategy: "jwt",
  },
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
        });

        if (!user || !user.passwordHash) {
          throw new Error("No user found with this email");
        }

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );

        if (!isValid) {
          throw new Error("Invalid password");
        }

        if (!user.isActive) {
          throw new Error("Your account is deactivated");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          companyId: user.companyId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.companyId = user.companyId;
      }
      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.companyId = token.companyId as string | null;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
});
