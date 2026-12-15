// The server's clock, sent with every page so client code dates blog
// translations by the server's publishing day rather than the device clock.
export const load = () => ({ serverNow: new Date() })
