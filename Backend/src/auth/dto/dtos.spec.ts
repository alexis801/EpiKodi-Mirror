import { SignUpDto } from './signUp.dto.js';

describe('Dtos', () => {
  it('should be defined', () => {
    expect(new SignUpDto()).toBeDefined();
  });
});
