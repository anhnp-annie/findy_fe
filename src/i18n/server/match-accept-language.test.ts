import { matchAcceptLanguage } from './match-accept-language';

describe('matchAcceptLanguage', () => {
  it.each([
    ['vi-VN,vi;q=0.9,en;q=0.8', 'vi'],
    ['fr-FR,en-US;q=0.8', 'en'],
    ['en', 'en'],
  ])('picks the best supported language of %s', (header, expected) => {
    expect(matchAcceptLanguage(header)).toBe(expected);
  });

  it.each(['fr-FR,de;q=0.9', '*', '', null])('falls back to the default (%p)', (header) => {
    expect(matchAcceptLanguage(header)).toBe('vi');
  });
});
