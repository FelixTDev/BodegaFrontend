import { expect, test } from "./fixtures";
import { API_URL, FRONTEND_URL } from "./support/env";

test("admins can access /usuarios", async ({ page, authenticatePage }) => {
  await authenticatePage(page, "admin");
  await page.goto("/usuarios");
  await expect(page).toHaveURL(`${FRONTEND_URL}/usuarios`);
});

test("standard users are redirected away from /usuarios", async ({ page, authenticatePage }) => {
  await authenticatePage(page, "user");
  await page.goto("/usuarios");
  await expect(page).toHaveURL(`${FRONTEND_URL}/profile`);
});

test("protected user endpoints distinguish 401 and 403, and admin access still works", async ({
  request,
  authHeaders,
}) => {
  const userHeaders = await authHeaders("user");
  const adminHeaders = await authHeaders("admin");

  await expect(async () => {
    expect((await request.get(`${API_URL}/api/users`)).status()).toBe(401);
    expect((await request.post(`${API_URL}/api/users`, { data: {} })).status()).toBe(401);
    expect((await request.put(`${API_URL}/api/users/1`, { data: { full_name: "X" } })).status()).toBe(401);
    expect((await request.delete(`${API_URL}/api/users/1`)).status()).toBe(401);
  }).toPass();

  const uniqueEmail = `api-user-${Date.now()}@example.com`;
  expect((await request.get(`${API_URL}/api/users`, { headers: userHeaders })).status()).toBe(403);
  expect(
    (
      await request.post(`${API_URL}/api/users`, {
        headers: userHeaders,
        data: { email: uniqueEmail, full_name: "No Admin", password: "Password123", role: "user" },
      })
    ).status(),
  ).toBe(403);
  expect((await request.put(`${API_URL}/api/users/1`, { headers: userHeaders, data: { full_name: "Cambio" } })).status()).toBe(403);
  expect((await request.delete(`${API_URL}/api/users/1`, { headers: userHeaders })).status()).toBe(403);

  const listResponse = await request.get(`${API_URL}/api/users`, { headers: adminHeaders });
  expect(listResponse.status()).toBe(200);
});
