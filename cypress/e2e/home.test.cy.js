/// <reference types="Cypress" />
describe('Home page', () => {
    beforeEach(() => {
        cy.fixture('courses.json').as('coursesJSON');
        cy.intercept('api/courses', {fixture: 'courses.json'}).as('courses');
        cy.visit('/');
    })

    it('should display all list of cource', () => {
        cy.contains("All Courses");
        cy.wait('@courses');
        cy.get('mat-card').should('have.length',9);
    })

    it('should display the advanced courses', () => {
        cy.get('.mdc-tab').should('have.length',2);
        cy.get('.mdc-tab').last().click();
        cy.get('.mat-mdc-card').its('length').should('be.gt',1);
        cy.get('.mat-mdc-card .mat-mdc-card-title').first().should('contain', 'Angular Security Course');
    })

    afterEach(() => {
        cy.screenshot();
    })
})