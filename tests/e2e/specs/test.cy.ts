describe('Yogalate', () => {
  it('loads the welcome screen', () => {
    cy.visit('/');
    cy.contains('Yogalate');
    cy.contains('Start quiz');
    cy.contains('Pose library');
  });

  it('opens the pose library', () => {
    cy.visit('/home');
    cy.contains('Pose library').click();
    cy.contains('Pose library');
    cy.contains('Navasana');
  });
});
