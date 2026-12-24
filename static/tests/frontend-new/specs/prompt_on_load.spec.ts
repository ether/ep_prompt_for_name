import {expect, Page, test} from '@playwright/test';
import {randomUUID} from 'node:crypto';
import {
  getPadBody, goToNewPad, goToPad,
} from 'ep_etherpad-lite/tests/frontend-new/helper/padHelper';

// The core user list popup, which holds the name field #myusernameedit.
const usersPopup = (page: Page) => page.locator('#users');

// Same waits as padHelper.goToPad, but with room for URL parameters.
const goToPadWithParams = async (page: Page, url: string) => {
  await page.goto(url);
  await page.waitForSelector('iframe[name="ace_outer"]');
  await page.waitForSelector('#editorcontainer.initialized');
  await page.frameLocator('iframe[name="ace_outer"]')
    .frameLocator('iframe[name="ace_inner"]')
    .locator('#innerdocbody[contenteditable="true"]')
    .waitFor({state: 'attached'});
};

test.describe('ep_prompt_for_name prompt on load', () => {
  test('the first and only user is asked for a name without typing', async ({page}) => {
    await goToNewPad(page);
    await expect(usersPopup(page)).toHaveClass(/popup-show/, {timeout: 8000});
    await expect(page.locator('#myusernameedit')).toBeFocused();
  });

  test('a user who already has a name is not prompted', async ({page}) => {
    const padId = `FRONTEND_TESTS${randomUUID()}`;
    await goToPadWithParams(page, `http://localhost:9001/p/${padId}?userName=Ann`);
    await page.waitForTimeout(3000);
    await expect(usersPopup(page)).not.toHaveClass(/popup-show/);
  });

  test('a user joining the same pad later is prompted on load', async ({browser, page}) => {
    const padId = await goToNewPad(page);
    const secondContext = await browser.newContext();
    try {
      const secondPage = await secondContext.newPage();
      await goToPad(secondPage, padId);
      await expect(usersPopup(secondPage)).toHaveClass(/popup-show/, {timeout: 8000});
      await expect(secondPage.locator('#myusernameedit')).toBeFocused();
    } finally {
      await secondContext.close();
    }
  });

  test('does not reopen after the popup was dismissed', async ({page}) => {
    await goToNewPad(page);
    await expect(usersPopup(page)).toHaveClass(/popup-show/, {timeout: 8000});
    await page.keyboard.press('Escape');
    await expect(usersPopup(page)).not.toHaveClass(/popup-show/);

    // Typing must not restart the prompt either.
    const padBody = await getPadBody(page);
    await padBody.click();
    await page.keyboard.type('hello');
    await page.waitForTimeout(7000);
    await expect(usersPopup(page)).not.toHaveClass(/popup-show/);
  });
});
