describe('Yoga Flow', () => {
  it('loads the welcome screen', () => {
    cy.visit('/');
    cy.contains('Yoga Flow');
    cy.contains('Start Practice');
    cy.contains('Poses Library');
  });

  it('opens the pose library', () => {
    cy.visit('/welcome');
    cy.contains('Poses Library').click();
    cy.contains('Yoga Poses');
    cy.contains('Bridge');
  });
});
