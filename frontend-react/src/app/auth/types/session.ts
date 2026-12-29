export type SessionUser = {
  id: string;
  name: string;
  email: string;
  money: number;
};

export type Session = {
  user: SessionUser | null;
};
