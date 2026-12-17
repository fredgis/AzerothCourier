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

    def test_tutoriel_sans_effet_sur_la_tournee(self):
        p = self.page
        p.click('#langue')
        sauvegarde = "localStorage.getItem('courrier-azeroth.route.v2')"
        avant = p.evaluate(sauvegarde)
        p.click('#initiation')
        p.keyboard.press('1')
        expect(p.locator('#conseil-essai')).to_contain_text('montagne')
        p.locator('#sceau-essai').drag_to(p.locator('#postes-essai').get_by_role('button', name='Forgefer'))
        p.click('#bougie-essai')
        expect(p.locator('#secret-essai')).to_contain_text('4, 8 et 12')
        p.click('#suite-essai')
        p.keyboard.press('f')
        expect(p.locator('#vol')).not_to_be_visible()
        p.click('#tutoriel section form button')
        self.assertEqual(p.evaluate(sauvegarde), avant)
        p.reload()
        expect(p.locator('#initiation')).not_to_be_visible()
        p.keyboard.press('1')
        p.click('#aide')
        p.click('#tuto-guide')
        expect(p.locator('#page-essai')).to_have_text('1/3')
        p.keyboard.press('Escape')
        p.keyboard.press('Enter')
        expect(p.locator('#numero')).to_have_text('Lettre 2 / 16')
        expect(p.locator('#billets')).to_have_text('3/3')

    def test_orgrimmar_signale_le_mauvais_choix_et_permet_de_reessayer(self):
        p = self.page
        p.click('#initiation')
        villes = p.locator('#postes-essai')
        orgrimmar = villes.get_by_role('button', name='Orgrimmar')
        orgrimmar.click()
        p.mouse.move(0, 0)
        expect(orgrimmar.get_by_text('Wrong city')).to_be_visible()
        expect(p.locator('#conseil-essai')).to_contain_text('Ironforge')
        expect(p.locator('#page-essai')).to_have_text('1/3')
        villes.get_by_role('button', name='Ironforge').click()
        expect(p.locator('#bougie-essai')).to_be_visible()
        p.click('#retour-essai')
        expect(orgrimmar.get_by_text('Wrong city')).not_to_be_visible()
        expect(p.locator('#conseil-essai')).not_to_contain_text('Ironforge')

    def test_fondu_interrompu_par_un_autre_ecran(self):
        p = self.page
        p.set_default_timeout(10000)
        p.evaluate('''() => {
            const pistes = new Set();
            const lire = HTMLAudioElement.prototype.play;
            HTMLAudioElement.prototype.play = function () {
              if (this.loop) pistes.add(this);
              return lire.call(this);
            };
            window.mix = () => [...pistes].filter(p => !p.paused);
        }''')
        p.click('#son')
        p.wait_for_function('mix()[0]?.volume === 0.48')
        p.keyboard.press('j')
        gains = p.wait_for_function('''() => {
            const v = mix().map(p => p.volume);
            return v.length === 2 && Math.min(...v) > 0.15 && v;
        }''').json_value()
        self.assertAlmostEqual(sum(v ** 2 for v in gains), .48 ** 2, places=5)
        # L'événement close du journal est émis après l'ouverture du vol.
        p.evaluate("() => { document.querySelector('#journal').close(); document.querySelector('#ouvrir-vol').click(); }")
        p.wait_for_function("mix().length === 1 && mix()[0].src.includes('ailes-du-vent') && mix()[0].volume === 0.48")
        p.keyboard.press('Escape')
        p.wait_for_function('mix().length === 2')
        p.keyboard.press('m')
        self.assertEqual(p.evaluate('mix().length'), 0)
