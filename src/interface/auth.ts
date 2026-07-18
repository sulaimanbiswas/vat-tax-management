export interface IUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  type: "admin" | "staff" | "doctor";
}

export interface ILoginPayload {
  identifier: string;
  password: string;
}
