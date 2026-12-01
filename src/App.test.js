import { render, screen, fireEvent, within, act } from '@testing-library/react';
import App from './App';
import { openEmail, buildMailto } from './email';

jest.mock('./email', () => ({
  ...jest.requireActual('./email'),
  openEmail: jest.fn(),
}));

function go(hash) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new Event('hashchange'));
  });
}

function click(element) {
  fireEvent.click(element);
  // jsdom fires hashchange asynchronously.
  act(() => {
    window.dispatchEvent(new Event('hashchange'));
  });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  window.location.hash = '';
  window.scrollTo = jest.fn();
  openEmail.mockClear();
});

test('shows the home page for an empty or unknown address', () => {
  window.location.hash = '#/does-not-exist';
  render(<App />);
  expect(screen.getByText('Explore Our Categories')).toBeInTheDocument();
});

test('every sitemap link opens a page with content', () => {
  render(<App />);
  const headings = {
    Home: 'Explore Our Categories',
    Menu: 'Explore Our Menu',
    Gallery: 'Our Gallery',
    Offers: 'Our Special Offers',
    About: /A passion for baking/,
    Contact: 'Send Us a Message',
    FAQ: /Frequently Asked/,
  };

  for (const [name, heading] of Object.entries(headings)) {
    go('#/sitemap');
    click(
      screen
        .getAllByRole('button')
        .find((button) => within(button).queryByRole('heading', { name }))
    );
    expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
  }
});

test('a home category card opens the filtered menu', () => {
  render(<App />);
  click(screen.getByRole('button', { name: /^Pies/ }));
  expect(window.location.hash).toBe('#/menu/pies');
  expect(screen.getAllByText('Add to Cart')).toHaveLength(2);
});

test('the cart survives a reload', () => {
  window.location.hash = '#/menu';
  const { unmount } = render(<App />);
  fireEvent.click(screen.getAllByText('Add to Cart')[0]);
  unmount();
  render(<App />);
  expect(
    screen.getByLabelText('Shopping cart with 1 items')
  ).toBeInTheDocument();
});

test('a damaged saved cart does not break the site', () => {
  localStorage.setItem('bakerzBiteCart', '{"not":"a list"}');
  render(<App />);
  expect(
    screen.getByLabelText('Shopping cart with 0 items')
  ).toBeInTheDocument();
});

test('placing an order prepares an email with the cart contents', () => {
  window.location.hash = '#/menu';
  render(<App />);
  fireEvent.click(screen.getAllByText('Add to Cart')[0]);
  fireEvent.click(screen.getByLabelText('Shopping cart with 1 items'));
  fireEvent.click(screen.getByText('Place Order'));
  fireEvent.change(screen.getByLabelText('Your Name'), {
    target: { value: 'Test Customer' },
  });
  fireEvent.change(screen.getByLabelText('Phone Number'), {
    target: { value: '0700000000' },
  });
  fireEvent.click(screen.getByText('Prepare Order Email'));

  const [subject, lines] = openEmail.mock.calls[0];
  expect(subject).toBe('Order from Test Customer');
  expect(lines).toContain('1 x Chocolate Fudge Cake - KSh 850');
  expect(lines).toContain('Subtotal: KSh 850');

  fireEvent.click(screen.getByText(/clear my cart/));
  expect(
    screen.getByLabelText('Shopping cart with 0 items')
  ).toBeInTheDocument();
});

test('the contact form prepares an email', () => {
  window.location.hash = '#/contact';
  render(<App />);
  const values = {
    'Your Name': 'Test',
    'Email Address': 'test@example.com',
    Subject: 'Hello',
    'Your Message': 'Hi there',
  };

  for (const [label, value] of Object.entries(values)) {
    const field = screen
      .getAllByLabelText(label)
      .find((input) => input.id.startsWith('contact-'));
    fireEvent.change(field, { target: { value } });
  }

  fireEvent.click(screen.getByText('Send Message'));
  expect(openEmail).toHaveBeenCalledWith(
    'Hello',
    expect.arrayContaining(['Hi there', 'Email: test@example.com'])
  );
});

test('email links escape special characters', () => {
  expect(buildMailto('A & B', ['x?y'])).toContain('subject=A%20%26%20B&body=x%3Fy');
});
