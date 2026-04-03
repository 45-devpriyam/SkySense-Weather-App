// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Jest can't parse ESM-only builds (like react-leaflet) with CRA's default Jest config.
// We mock them so unit tests can run without loading the real map implementation.
jest.mock('leaflet', () => ({
  __esModule: true,
  default: {
    divIcon: () => ({}),
  },
}));

jest.mock('react-leaflet', () => {
  // eslint-disable-next-line react/display-name
  const Fragment = ({ children }) => children || null;
  return {
    __esModule: true,
    MapContainer: ({ children }) => <div>{children}</div>,
    TileLayer: () => null,
    Marker: ({ children }) => <Fragment>{children}</Fragment>,
    Popup: ({ children }) => <Fragment>{children}</Fragment>,
    useMap: () => ({
      setZoom: () => {},
      getZoom: () => 2,
    }),
  };
});
