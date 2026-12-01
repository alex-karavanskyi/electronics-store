import { homeData } from '../fixtures/home'

const product = {
  id: 'responsive-phone',
  name: 'PhoneWithAnExtremelyLongUnbrokenModelNumber1234567890',
  price: 99999,
  category: 'phones',
  description: 'Responsive catalog fixture.',
  image:
    'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100"/%3E',
  images: [],
}

describe('Responsive catalog layout', () => {
  for (const width of [320, 375, 768, 1024, 1025]) {
    it(`keeps card controls and sorting within their containers at ${width}px`, () => {
      cy.viewport(width, 900)
      cy.intercept('GET', '**/api/products/home', homeData([product]))
      cy.intercept('GET', '**/api/products/catalog*', {
        items: [product],
        total: 600,
        page: 50,
        pageSize: 6,
        min_price: 0,
        max_price: 99999,
      }).as('catalog')
      cy.visit('/?page=50')
      cy.wait('@catalog')
      cy.get('#collection article')
        .first()
        .should(card => {
          const bounds = card[0].getBoundingClientRect()
          expect(bounds.left).to.be.at.least(0)
          expect(bounds.right).to.be.at.most(width)
          for (const element of card[0].querySelectorAll(
            'footer h3, footer h4, footer h5, footer button'
          )) {
            const child = element.getBoundingClientRect()
            expect(child.left).to.be.at.least(bounds.left)
            expect(child.right).to.be.at.most(bounds.right)
          }
          expect(card[0].scrollWidth).to.be.at.most(card[0].clientWidth + 1)
        })
      cy.get('nav[aria-label="Product pagination"] a').should('have.length', 7)
      if (width <= 1024) cy.contains('button', /^Sort$/).click()
      cy.get('select[name="sort"]')
        .should('be.visible')
        .and(select => {
          const element = select[0]
          const bounds = element.getBoundingClientRect()
          const panel = element.closest('[role="dialog"]')
          expect(bounds.left).to.be.at.least(0)
          expect(bounds.right).to.be.at.most(width)
          if (panel) {
            const content = element.closest('[class*="sidebarContent"]')
            expect(content.scrollWidth).to.be.at.most(content.clientWidth + 1)
          }
        })
    })
  }
})

describe('Filter panel themes and sizing', () => {
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 1280]) {
      it(`keeps filters readable in ${theme} at ${width}px`, () => {
        cy.viewport(width, 900)
        cy.intercept('GET', '**/api/products/home', {
          ...homeData([product]),
          categories: [
            'phones',
            'laptops',
            'headphones',
            'VeryLongCategoryNameWithoutSpaces1234567890',
          ],
        })
        cy.intercept('GET', '**/api/products/catalog*', {
          items: [product],
          total: 1,
          page: 1,
          pageSize: 6,
          min_price: 0,
          max_price: 99999,
        }).as('catalog')
        cy.visit('/?category=phones&minPrice=200&price=99999', {
          onBeforeLoad(win) {
            win.localStorage.setItem('volt_theme', theme)
          },
        })
        cy.wait('@catalog')
        cy.get('html').should('have.attr', 'data-theme', theme)
        if (width === 320) cy.contains('button', /^Filters$/).click()
        const selector =
          width === 320
            ? '[class*="sidebarContent"][class*="right"]'
            : 'aside[aria-label="Product filters"]'
        cy.get(selector).as('filters').scrollIntoView().should('be.visible')
        cy.get('@filters').should(panel => {
          const element = panel[0]
          expect(element.scrollWidth).to.be.at.most(element.clientWidth + 1)
          const bounds = element.getBoundingClientRect()
          expect(bounds.left).to.be.at.least(0)
          expect(bounds.right).to.be.at.most(width)
          const style =
            element.ownerDocument.defaultView.getComputedStyle(element)
          expect(style.backgroundColor).to.equal(
            theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(28, 41, 48)'
          )
          for (const input of element.querySelectorAll(
            'input[type="search"], input[type="number"]'
          )) {
            const field = input.getBoundingClientRect()
            expect(field.left).to.be.at.least(bounds.left)
            expect(field.right).to.be.at.most(bounds.right)
            const control =
              element.ownerDocument.defaultView.getComputedStyle(input)
            expect(control.color).to.equal(
              theme === 'light' ? 'rgb(23, 33, 43)' : 'rgb(237, 242, 244)'
            )
          }
        })
        cy.get('@filters')
          .find('input[aria-label^="Maximum price"]')
          .should('have.value', '99999')
        cy.screenshot(`filters-${theme}-${width}`, { capture: 'viewport' })
        cy.get('@filters').contains('button', 'Reset all').click()
        cy.location('search').should('eq', '')
        cy.get('@filters').contains('All products').should('be.visible')
      })
    }
  }
})
