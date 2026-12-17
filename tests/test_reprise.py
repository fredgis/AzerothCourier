import sys
import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


class RepriseTournee(unittest.TestCase):
    def setUp(self):
        playwright = sync_playwright().start()
        self.addCleanup(playwright.stop)
        browser = playwright.chromium.launch(channel='msedge' if sys.platform == 'win32' else None)
        self.addCleanup(browser.close)
        self.page = browser.new_page(viewport={'width': 1366, 'height': 768}, offline=True)
        self.page.goto(Path(__file__).resolve().parents[1].joinpath('docs', 'index.html').as_uri())
        self.page.set_default_timeout(5000)

    def test_clic_apres_vol_et_galerie(self):
        page = self.page
        page.click('#langue')
        page.click('#son')
        for i in range(3):
            page.click('#ouvrir-vol')
            page.click('#decoller')
            page.wait_for_function("document.querySelector('#horizon-vol video').currentTime > 0.35")
            page.click('#vol form button')
            page.click('#ouvrir-cinema')
            page.locator('#pellicule button').nth(i + 2).click()
            page.wait_for_function("document.querySelector('#ecran video').currentTime > 0.4")
            page.click('#cinema form button')
            page.locator('.destination').nth(i).click()
            page.wait_for_function("!document.querySelector('#papier').getAnimations({subtree: true}).length")
            page.click('#suite')
        expect(page.locator('#numero')).to_have_text('Lettre 4 / 16')
        expect(page.locator('.destination:enabled')).to_have_count(3)
        expect(page.locator('#ouvrir-vol')).to_be_disabled()

    def test_entree_apres_fermeture_des_paysages(self):
        page = self.page
        page.keyboard.press('1')
        page.click('#ouvrir-cinema')
        page.keyboard.press('ArrowRight')
        page.keyboard.press('Escape')
        expect(page.locator('#suite')).to_be_focused()
        page.keyboard.press('Enter')
        expect(page.locator('#numero')).to_have_text('Letter 2 / 16')
        expect(page.locator('dialog[open]')).to_have_count(0)
