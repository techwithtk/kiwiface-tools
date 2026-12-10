import { describe, it, expect } from 'vitest';
import { caseOps as c } from './case';

describe('case ops', () => {
  const s = 'helloWorld foo_bar';
  it('converts', () => {
    expect(c.camel(s, {})).toBe('helloWorldFooBar');
    expect(c.pascal(s, {})).toBe('HelloWorldFooBar');
    expect(c.snake(s, {})).toBe('hello_world_foo_bar');
    expect(c.kebab(s, {})).toBe('hello-world-foo-bar');
    expect(c.constant(s, {})).toBe('HELLO_WORLD_FOO_BAR');
    expect(c.dot(s, {})).toBe('hello.world.foo.bar');
    expect(c.title('the quick fox', {})).toBe('The Quick Fox');
    expect(c.sentence('HELLO there. how ARE you', {})).toBe('Hello there. How are you');
  });
  it('works per line', () => {
    expect(c.snake('a b\nc d', {})).toBe('a_b\nc_d');
  });
});
