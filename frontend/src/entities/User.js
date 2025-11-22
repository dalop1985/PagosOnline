import { api } from "@/utils/api";

export class User {
  static async me() {
    return await api.get('/auth/me/');
  }
}