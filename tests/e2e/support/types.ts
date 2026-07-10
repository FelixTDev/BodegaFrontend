export type Role = "admin" | "user";

export interface ResetData {
  admin_email: string;
  admin_password: string;
  user_email: string;
  user_password: string;
  product_ids: {
    inka_cola: number;
    agua: number;
  };
  client_id: number;
  supplier_id: number;
  box_id: number;
}

export interface TokenPair {
  access_token: string;
  refresh_token: string;
  token_type: string;
}
