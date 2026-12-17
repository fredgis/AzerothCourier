import sys
import unittest
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


class Expedition(unittest.TestCase):
    def setUp(self):
        playwright = sync_playwright().start()
        self.addCleanup(playwright.stop)
        browser = playwright.chromium.launch(channel='msedge' if sys.platform == 'win32' else None)
        self.addCleanup(browser.close)
        self.page = browser.new_page(offline=True, reduced_motion='reduce')
        self.page.goto(Path(__file__).resolve().parents[1].joinpath('docs', 'index.html').as_uri())
        self.page.set_default_timeout(5000)

    def test_reprise_et_indices_sans_verrouillage_par_erreur(self):
        p = self.page
        p.click('#ouvrir-enquete')
        p.click('#bougie')
        expect(p.locator('[data-act="look"]:enabled')).to_have_count(0)
        p.keyboard.press('Escape')
        for _ in range(4):
            p.keyboard.press('1')
            p.keyboard.press('Enter')
        p.reload()
        expect(p.locator('#numero')).to_have_text('Letter 5 / 16')
        p.keyboard.press('j')
        expect(p.locator('[data-act="look"]:enabled')).to_have_count(1)
        p.click('[data-act="look"]:enabled')
        mark = p.evaluate('expedition.dossier.glyphes[0]')
        p.click(f'[data-act="mark"][data-id="{mark}"]')
        p.keyboard.press('Escape')
        p.click('#langue')
        p.reload()
        p.keyboard.press('j')
        expect(p.locator('.haltes .glyphe')).to_have_count(1)
        expect(p.locator('#chapitre')).to_have_text('Le 17e pli')

    def test_niveaux_et_nouvelle_tournee(self):
        p = self.page
        for mode, options, goal in [('apprentice', 2, 5), ('mythic', 4, 8), ('courier', 3, 7)]:
            p.click('#niveau')
            p.click(f'[data-act="level"][data-id="{mode}"]')
            p.click('[data-act="start"]')
            expect(p.locator('.destination')).to_have_count(options)
            p.keyboard.press('f')
            expect(p.locator('#detail-vol')).to_contain_text(f'{goal} of 10')
            p.click('#decoller')
            p.keyboard.press('Escape')
            p.reload()
            expect(p.locator('#billets')).to_have_text('2/3')
            expect(p.locator('.destination')).to_have_count(options)

    def test_entree_juste_apres_un_indice(self):
        p = self.page
        for _ in range(3):
            p.keyboard.press('1')
            p.keyboard.press('Enter')
        p.keyboard.press('1')
        p.click('#indice-postal')
        p.keyboard.press('Escape')
        p.keyboard.press('Enter')
        expect(p.locator('#numero')).to_have_text('Letter 5 / 16')
        expect(p.locator('dialog[open]')).to_have_count(0)

    def test_coffre_mythique_et_fin_persistante(self):
        p = self.page
        p.click('#niveau')
        p.click('[data-act="level"][data-id="mythic"]')
        p.click('[data-act="start"]')
        for _ in range(16):
            p.keyboard.press('4')
            p.keyboard.press('Enter')
        p.click('#fin-mystere')
        p.click('#bougie')
        data = p.evaluate('expedition.dossier')
        for i, glyph in enumerate(data['glyphes']):
            p.click(f'[data-act="look"][data-id="{i}"]')
            p.click(f'[data-act="mark"][data-id="{glyph}"]')
        p.click('[data-act="chart"]')
        tiles = p.locator('.tuile')
        pieces = data['tuiles']
        for i, piece in enumerate(pieces):
            if data['angles'][piece]:
                tiles.nth(i).click()
                for _ in range(4 - data['angles'][piece]):
                    p.keyboard.press('r')
                tiles.nth(i).click()
        for i in range(len(pieces)):
            j = pieces.index(i)
            if i != j:
                tiles.nth(i).drag_to(tiles.nth(j))
                pieces[i], pieces[j] = pieces[j], pieces[i]
        p.click('[data-act="lock"]')
        p.click('[data-act="unlock"]')
        expect(p.locator('[data-act="finish"]')).to_have_count(0)

        # Solve the three coupled wheels from the clues, without mutating game state.
        order = [1, 0, 2] if data['inverse'] else [2, 0, 1]
        x, y, z = [data['glyphes'][n] + 1 - wheel for n, wheel in zip(order, data['roues'])]
        for i, offset in enumerate([x + y - z, y + z - x, z + x - y]):
            for _ in range(4 * offset % 7):
                p.click(f'[data-act="turn"][data-id="{i}"][data-delta="1"]')
        p.click('[data-act="unlock"]')
        p.click('[data-act="finish"][data-id="1"]')
        p.reload()
        p.keyboard.press('b')
        expect(p.locator('[data-act="equip"][data-id="owl"]')).to_be_enabled()
        expect(p.locator('[data-act="equip"][data-id="drake"]')).to_be_disabled()
