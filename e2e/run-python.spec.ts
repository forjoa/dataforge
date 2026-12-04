import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { test, expect, type Page } from '@playwright/test'

const TITANIC = readFileSync(join(__dirname, 'fixtures', 'titanic.parquet'))
const PARQUET_URL = 'https://huggingface.co/datasets/test/titanic.parquet'

/** Serve the Titanic dataset locally instead of hitting Hugging Face */
async function mockHuggingFace(page: Page) {
  await page.route('https://datasets-server.huggingface.co/**', (route) => {
    const url = new URL(route.request().url())
    if (url.pathname === '/parquet') {
      return route.fulfill({
        json: { parquet_files: [{ config: 'default', split: 'train', url: PARQUET_URL, size: TITANIC.length }] },
      })
    }
    // Preview rows: an empty page is enough for these tests
    return route.fulfill({ json: { rows: [], num_rows_total: 0, num_rows_per_page: 100 } })
  })
  await page.route(PARQUET_URL, (route) =>
    route.fulfill({ body: TITANIC, headers: { 'content-type': 'application/octet-stream' } }),
  )
}

/** Replace the editor's contents through Monaco's own model */
async function setCode(page: Page, code: string) {
  await page.locator('.monaco-editor').first().waitFor()
  await page.evaluate((value) => {
    const monaco = (window as unknown as { monaco?: { editor: { getModels: () => { setValue: (v: string) => void }[] } } }).monaco
    monaco?.editor.getModels()[0]?.setValue(value)
  }, code)
}

test('runs pandas code against the exercise dataset', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  await setCode(page, "rates = df.groupby('Sex')['Survived'].mean().round(3)\nprint(len(df))\nrates")
  await page.getByRole('button', { name: /Run code/ }).click()

  const output = page.getByRole('region', { name: 'Code output' })
  await expect(output).toContainText(/Done in/)
  await expect(output).toContainText('891 rows x 12 columns')
  await expect(output).toContainText('female    0.742')
  await expect(output).toContainText('male      0.189')

  // Each run gets a fresh df: mutations do not leak into the next run
  await setCode(page, "df['x'] = 1\nprint(df.shape)")
  await page.getByRole('button', { name: /Run code/ }).click()
  await expect(output).toContainText('(891, 13)')
  await setCode(page, 'print(df.shape)')
  await page.getByRole('button', { name: /Run code/ }).click()
  await expect(output).toContainText('(891, 12)')
})

test('shows tracebacks from the user code only', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  await setCode(page, "x = 1\ndf['NotAColumn']")
  await page.getByRole('button', { name: /Run code/ }).click()
  const alert = page.getByRole('region', { name: 'Code output' }).getByRole('alert')
  await expect(alert).toContainText("KeyError: 'NotAColumn'")
  await expect(alert).toContainText('line 2')
  await expect(alert).not.toContainText('pandas/core')
})

test('keeps edited code across reloads until Reset', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  await setCode(page, 'print("kept")')
  await expect(page.getByText('Saved locally')).toBeVisible()
  await page.reload()
  await page.locator('.monaco-editor').first().waitFor()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('print("kept")')

  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Reset code to starter code' }).click()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('import pandas as pd')
  await expect(page.getByText('Saved locally')).toBeHidden()
  await page.reload()
  await page.locator('.monaco-editor').first().waitFor()
  await expect(page.locator('.monaco-editor .view-lines')).toContainText('import pandas as pd')
})

test('grades each task after a run', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  await setCode(
    page,
    [
      "survival_by_class = df.groupby('Pclass')['Survived'].mean()",
      "survival_by_gender = df.groupby('Sex')['Survived'].mean() * 100  # percentages are fine too",
      "age_analysis = df.groupby('Survived')['Age'].median()  # wrong: the task asks for the mean",
    ].join('\n'),
  )
  await page.getByRole('button', { name: /Run code/ }).click()
  const verify = page.getByRole('button', { name: /Verify/ })
  await expect(verify).toContainText('2/5 passed')
  await verify.click()
  await expect(page.getByText('Average age of survivors: got 28, expected about 28.34')).toBeVisible()
  await expect(page.getByText('Define `fare_analysis` to check this task')).toBeVisible()
  await expect(page.getByText('✓ Pass')).toHaveCount(2)

  // The exercise list remembers the progress
  await page.goto('/exercises')
  await expect(page.getByLabel('2 of 5 tasks passed')).toBeVisible()
})

test('reveals hints one at a time', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  const hints = page.getByRole('region', { name: 'Hints' })
  await expect(hints).toContainText('Hints · 0/3')
  await hints.getByRole('button', { name: 'Show a hint' }).click()
  await expect(hints.getByRole('listitem')).toHaveCount(1)
  await hints.getByRole('button', { name: 'Next hint' }).click()
  await expect(hints.getByRole('listitem')).toHaveCount(2)
})

test('runs SQL against the dataset as table df', async ({ page }) => {
  await mockHuggingFace(page)
  await page.goto('/exercises/titanic-survival-analysis')
  await page.getByRole('button', { name: 'Switch to SQL' }).click()
  await setCode(page, 'SELECT Sex, ROUND(AVG(Survived), 3) AS rate FROM df GROUP BY Sex;')
  await page.getByRole('button', { name: /Run code/ }).click()
  const output = page.getByRole('region', { name: 'Code output' })
  await expect(output).toContainText(/Done in/)
  await expect(output).toContainText('female  0.742')
  await expect(output).toContainText('(2 rows)')

  // Errors are readable, and every run starts from the original table
  await setCode(page, 'DELETE FROM df; SELECT COUNT(*) AS n FROM df; SELECT nope FROM df')
  await page.getByRole('button', { name: /Run code/ }).click()
  await expect(output.getByRole('alert')).toContainText('no such column: nope')
  await setCode(page, 'SELECT COUNT(*) AS n FROM df')
  await page.getByRole('button', { name: /Run code/ }).click()
  await expect(output).toContainText('891')
})
