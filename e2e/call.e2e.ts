import {test, expect} from "@playwright/test";

test("two people connect and chat", async ({browser}) => {
    const user1 = await (await browser.newContext()).newPage();
    const user2 = await (await browser.newContext()).newPage();

    await user1.goto("/");
    await expect(user1.getByText("Not in a call")).toBeVisible();
    await user1.getByRole("button", { name: "Start new call" }).click();
    await expect(user1.getByPlaceholder("Waiting for others to join…")).toBeVisible();


    await user2.goto(user1.url());
    await expect(user2.getByText("Not in a call")).toBeVisible();

    const user2Dialog = user2.getByRole("dialog");
    await user2Dialog.getByPlaceholder("Enter name").fill("User 2");
    await user2Dialog.getByRole("button", {name: "Join call"}).click();

    await expect(user1.getByPlaceholder("Message")).toBeEnabled({timeout: 15_000});
    await expect(user2.getByPlaceholder("Message")).toBeEnabled({timeout: 15_000});

    await user1.getByPlaceholder("Message").fill("Hello user 2");
    await user1.getByRole("button", {name: "Send"}).click();
    await expect(user2.getByRole("listitem").filter({hasText: "Hello user 2"}),).toBeVisible();
});
