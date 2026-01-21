/**
 * @format
 */

import {it} from '@jest/globals';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';
// Note: import explicitly to use the types shipped with jest.

it('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
