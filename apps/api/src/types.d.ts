declare namespace Express {
  interface Request {
    auth: { workspace: any; user: any; session: any };
  }
}
