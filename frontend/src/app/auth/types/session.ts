export type SessionUser = {
  id: string;
  username: string;
  email: string;
  money: number;
};

export type Session = {
  user: SessionUser | null;
};
