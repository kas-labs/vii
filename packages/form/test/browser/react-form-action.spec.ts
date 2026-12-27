import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function openAction(page: Page, query = ""): Promise<void> {
  await page.goto(`/?scenario=react-form-action${query}`);
}

async function fillUserValues(page: Page, title = "user-title"): Promise<void> {
  await page.locator("#p3c-title").fill(title);
  await page.locator("#p3c-notes").fill("user-notes");
  await page.locator("#p3c-agree").check();
  await page.locator("#p3c-plan").selectOption("pro");
  await page.locator("#p3c-color-blue").check();
}

async function expectInitialControls(page: Page): Promise<void> {
  await expect(page.locator("#p3c-title")).toHaveValue("initial-title");
  await expect(page.locator("#p3c-notes")).toHaveValue("initial-notes");
  await expect(page.locator("#p3c-agree")).not.toBeChecked();
  await expect(page.locator("#p3c-plan")).toHaveValue("basic");
  await expect(page.locator("#p3c-color-red")).toBeChecked();
}

async function expectUserControls(page: Page, title = "user-title"): Promise<void> {
  await expect(page.locator("#p3c-title")).toHaveValue(title);
  await expect(page.locator("#p3c-notes")).toHaveValue("user-notes");
  await expect(page.locator("#p3c-agree")).toBeChecked();
  await expect(page.locator("#p3c-plan")).toHaveValue("pro");
  await expect(page.locator("#p3c-color-blue")).toBeChecked();
}

async function treeValues(page: Page) {
  return page.evaluate(() => {
    const form = (window as Window & { __viiP3c?: { form: { rawValue: { get(): unknown } } } })
      .__viiP3c?.form;
    return form?.rawValue.get();
  });
}

test.describe("React 19 Form Actions", () => {
  for (const outcome of ["succeeded", "invalid", "server-invalid"] as const) {
    test(`keeps checkbox, radio, and select aligned after ${outcome}`, async ({ page }) => {
      await openAction(page, `&outcome=${outcome}`);
      if (outcome === "invalid") {
        await fillUserValues(page, "");
      } else {
        await fillUserValues(page);
      }
      await page.locator("#p3c-submit").click();
      await expect(page.locator("#p3c-status")).toHaveText(
        outcome === "succeeded" ? "succeeded" : outcome === "invalid" ? "idle" : "failed",
      );
      await expectUserControls(page, outcome === "invalid" ? "" : "user-title");
      await expect(page.locator("#p3c-notes")).toHaveValue("user-notes");
      expect(await treeValues(page)).toMatchObject({
        notes: "user-notes",
        agree: true,
        plan: "pro",
        color: "blue",
      });
    });
  }

  test("keeps controls aligned after late mount, key replacement, and StrictMode", async ({
    page,
  }) => {
    await openAction(page, "&late=1&strict=1");
    await page.locator("#p3c-mount").click();
    await fillUserValues(page);
    await page.locator("#p3c-replace").click();
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText("succeeded");
    await expectUserControls(page);
  });

  test("keeps controls aligned when the form key changes before edit", async ({ page }) => {
    await openAction(page);
    await page.locator("#p3c-replace").click();
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText("succeeded");
    await expectUserControls(page);
  });

  test("keeps controls aligned when the form key changes after edit", async ({ page }) => {
    await openAction(page);
    await fillUserValues(page);
    await page.locator("#p3c-replace").click();
    await expectUserControls(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText("succeeded");
    await expectUserControls(page);
  });

  test("restores controlled values through the Vii form.reset() path", async ({ page }) => {
    await openAction(page);
    await fillUserValues(page);
    await page.locator("#p3c-vii-reset").click();
    await expectInitialControls(page);
    expect(await treeValues(page)).toMatchObject({
      title: "initial-title",
      notes: "initial-notes",
      agree: false,
      plan: "basic",
      color: "red",
    });
  });

  test("cancels a native reset button before the first submit", async ({ page }) => {
    await openAction(page);
    await fillUserValues(page);
    await page.locator("#p3c-restore").click();
    await expectUserControls(page);
    expect(await treeValues(page)).toMatchObject({ title: "user-title", agree: true, plan: "pro" });
  });

  for (const inline of ["action", "formRef", "compose"] as const) {
    for (const timing of ["before", "after"] as const) {
      test(`keeps controls aligned with inline ${inline} and state ${timing} await`, async ({
        page,
      }) => {
        await openAction(page, `&inline=${inline}&timing=${timing}`);
        await fillUserValues(page);
        await page.locator("#p3c-submit").click();
        await expect(page.locator("#p3c-status")).toHaveText("succeeded");
        await expect(page.locator("#p3c-busy")).toHaveText(timing);
        await expectUserControls(page);
      });
    }
  }

  test("replaces the form with an Error Boundary when submit throws", async ({ page }) => {
    await openAction(page, "&outcome=throw&boundary=1");
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-boundary")).toHaveText("boundary");
    await expect(page.locator("#p3c-form")).toHaveCount(0);
  });

  test("unmounts the root when submit throws without an Error Boundary", async ({ page }) => {
    await openAction(page, "&outcome=throw");
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-form")).toHaveCount(0);
    await expect(page.locator("#p3c-root")).toBeEmpty();
  });

  test("contains unexpected rejection when onSubmitException is provided", async ({ page }) => {
    await openAction(page, "&outcome=throw&contain=1");
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-failed")).toHaveText("Save failed");
    await expectUserControls(page);
  });

  test("contains duplicate reject when onSubmitException is provided", async ({ page }) => {
    await openAction(page, "&outcome=duplicate&contain=1");
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText(/validating|submitting/);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText("succeeded");
    await expect(page.locator("#p3c-form")).toHaveCount(1);
    await expectUserControls(page);
  });

  test("unmounts the root on duplicate reject without onSubmitException", async ({ page }) => {
    await openAction(page, "&outcome=duplicate");
    await fillUserValues(page);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-status")).toHaveText(/validating|submitting/);
    await page.locator("#p3c-submit").click();
    await expect(page.locator("#p3c-form")).toHaveCount(0);
  });

  test("has no Axe violations on the React 19 action form", async ({ page }) => {
    await openAction(page);
    const results = await new AxeBuilder({ page }).include("#p3c-form").analyze();
    expect(results.violations).toEqual([]);
  });
});
