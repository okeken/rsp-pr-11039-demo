import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from '@react-spectrum/s2/Provider';
import { Link } from '@react-spectrum/s2/Link';
import {
  Cell,
  Column,
  Row,
  TableBody,
  TableHeader,
  TableView,
} from '@react-spectrum/s2/TableView';
import './styles.css';

const words = [
  'apple',
  'birch',
  'cloud',
  'dune',
  'elm',
  'fern',
  'grove',
  'harbor',
];
const rowCount = 128;
let seed = 42;

// Seeded so every refresh produces the same synthetic rows.
function randomInt(max) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return Math.floor((seed / 2 ** 32) * max);
}

const rows = Array.from({ length: rowCount }, (_, index) => ({
  id: index + 1,
  text: Array.from(
    { length: 3 + randomInt(15) },
    () => words[randomInt(words.length)]
  ).join(' '),
  value: randomInt(1000),
}));

const fixEnabled = globalThis.__RSP_PR_11039__ !== false;

function App() {
  return (
    <Provider locale="en-US">
      <main>
        <p>
          <strong>
            PR #11039 fix: {fixEnabled ? 'ON' : 'OFF (published 1.8.2)'}
          </strong>{' '}
          <a href={fixEnabled ? '?fix=off' : '?fix=on'}>
            switch {fixEnabled ? 'off' : 'on'}
          </a>
        </p>
        <p>
          Scroll the page to Entry {rowCount}, then scroll slightly back up.
          With the fix off, the table gets its own scrollbar and the last rows
          are missing or blank. With it on, the table grows to fit every row.
        </p>
        <TableView
          aria-label="Sample entries"
          density="spacious"
          overflowMode="wrap"
        >
          <TableHeader>
            <Column
              id="entry"
              isRowHeader
              allowsResizing
              defaultWidth="1fr"
              minWidth={132}
            >
              Entry
            </Column>
            <Column id="text" allowsResizing defaultWidth="1fr" minWidth={132}>
              Sample text
            </Column>
            <Column id="value" allowsResizing defaultWidth="1fr" minWidth={132}>
              Value
            </Column>
          </TableHeader>
          <TableBody items={rows}>
            {({ id, text, value }) => (
              <Row id={id}>
                <Cell>Entry {id}</Cell>
                <Cell>
                  {text}{' '}
                  <Link href="https://example.com" target="_blank">
                    example
                  </Link>
                </Cell>
                <Cell>{value}</Cell>
              </Row>
            )}
          </TableBody>
        </TableView>
        <p>End of sample.</p>
      </main>
    </Provider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
