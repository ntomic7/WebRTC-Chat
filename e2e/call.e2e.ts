import { test, expect, Browser, Page, Locator } from "@playwright/test";

async function newUser(browser: Browser): Promise<Page> {
    const context = await browser.newContext();
    return context.newPage();
}
async function startCall(page: Page, name: string): Promise<void> {
    await page.goto("/");
    await expect(page.getByText("Not in a call")).toBeVisible();
    await page.locator(".controls").getByPlaceholder("Enter name").fill(name);
    await page.getByRole("button", { name: "Start new call" }).click();
    await expect(page.getByPlaceholder("Waiting for others to join…")).toBeVisible();
}
async function joinViaInvite(page: Page, inviteUrl: string, name: string): Promise<void> {
    await page.goto(inviteUrl);
    await expect(page.getByText("Not in a call")).toBeVisible();
    const dialog = page.getByRole("dialog");
    await dialog.getByPlaceholder("Enter name").fill(name);
    await dialog.getByRole("button", { name: "Join call" }).click();
}
async function waitUntilConnected(page: Page): Promise<void> {
    await expect(page.getByPlaceholder("Message")).toBeEnabled({ timeout: 15_000 });
}
async function sendChat(page: Page, text: string): Promise<void> {
    await page.getByPlaceholder("Message").fill(text);
    await page.getByRole("button", { name: "Send" }).click();
}
function chatMessage(page: Page, text: string): Locator {
    return page.getByRole("listitem").filter({ hasText: text });
}


test("two people connect and chat", async ({ browser }) => {
    const user1 = await newUser(browser);
    const user2 = await newUser(browser);

    await startCall(user1, "User 1");
    await joinViaInvite(user2, user1.url(), "User 2");
    await waitUntilConnected(user1);
    await waitUntilConnected(user2);

    await sendChat(user1, "Hello user 2");
    await expect(chatMessage(user2, "Hello user 2")).toBeVisible();
});

test("three people connect and chat", async ({ browser }) => {
    const user1 = await newUser(browser);
    const user2 = await newUser(browser);
    const user3 = await newUser(browser);

    await startCall(user1, "User 1");
    await joinViaInvite(user2, user1.url(), "User 2");
    await waitUntilConnected(user2);
    await joinViaInvite(user3, user1.url(), "User 3");
    await waitUntilConnected(user3);

    await sendChat(user1, "hello everyone");
    await expect(chatMessage(user2, "hello everyone")).toBeVisible();
    await expect(chatMessage(user3, "hello everyone")).toBeVisible();

    await sendChat(user3, "hi from user 3");
    await expect(chatMessage(user2, "hi from user 3")).toBeVisible();
});

test("leaving a call", async ({ browser }) => {
    const user1 = await newUser(browser);
    const user2 = await newUser(browser);

    await startCall(user1, "User 1");
    await joinViaInvite(user2, user1.url(), "User 2");
    await waitUntilConnected(user1);

    await user2.getByRole("button", { name: "Leave call" }).click();
    await expect(user2.getByRole("button", { name: "Start new call" })).toBeVisible();
    await expect(user2.locator(".room")).toHaveCount(0);

    await expect(user1.getByPlaceholder("Waiting for others to join…")).toBeVisible();
});

test("joining a room that does not exist", async ({ page }) => {
    await joinViaInvite(page, "/?room=doesnotexist", "Dave");

    await expect(page.getByText("That room doesn't exist.")).toBeVisible();
});