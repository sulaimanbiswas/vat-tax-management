interface IRole {
  _id: string;
  name: string;
  permissions: string[];
}

export interface IUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  phone: string;
  address?: string;
  profileImage?: string;
  designation?: string;
  status?: string;
  role: IRole | null;
  type: "admin" | "staff" | "doctor";
}

export interface ILoginPayload {
  identifier: string;
  password: string;
}
