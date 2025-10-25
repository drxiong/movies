import '@testing-library/jest-dom'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from './msw/server'
import { BroadcastChannel as NodeBroadcastChannel } from 'worker_threads'

if (typeof globalThis.BroadcastChannel === 'undefined') {
  globalThis.BroadcastChannel = NodeBroadcastChannel as unknown as typeof BroadcastChannel
}

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => server.resetHandlers())

afterAll(() => server.close())
