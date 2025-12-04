import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt } from 'passport-jwt';
import { usersService } from '../services/usersService';
import { IUser, User } from '../models/User';
var MicrosoftStrategy = require('passport-microsoft').Strategy;

interface JwtPayload {
  userId: string;
}

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user: IUser, done) => {
  done(null, user);
});

passport.use(
  new MicrosoftStrategy(
    {
      clientID: process.env.MICROSOFT_CLIENT_ID,
      clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
      callbackURL: process.env.MICROSOFT_REDIRECT_URI,
      tenant: process.env.MICROSOFT_TENANT,
      scope: ['user.read'],
      authorizationURL: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize',
      tokenURL: 'https://login.microsoftonline.com/common/oauth2/v2.0/token',
      graphApiVersion: 'v1.0',
      addUPNAsEmail: false,
      apiEntryPoint: 'https://graph.microsoft.com',
    },
    async (accessToken: any, refreshToken: any, profile: any, done: any) => {
      try {
        return done(null, profile);
      } catch (error) {
        return done(error);
      }
    }
  )
);

passport.use(
  new JwtStrategy(
    {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET as string,
    },
    async (payload: JwtPayload, done: (error: any, user?: any) => void) => {
      try {
        const user = await usersService.getUserById(payload.userId);
        if (!user) {
          return done(null, false);
        }
        return done(null, user);
      } catch (err) {
        return done(err, false);
      }
    }
  )
);

export default passport;
