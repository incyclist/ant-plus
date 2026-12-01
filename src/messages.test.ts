import { Messages } from './messages';

// The ANT message checksum is the XOR of all preceding bytes, including the sync byte
const xor = (bytes: Buffer) => bytes.reduce((x, b) => x ^ b, 0);

describe('Messages', () => {
	describe('getChecksum', () => {
		test('keeps a final value of 0xFF', () => {
			expect(Messages.getChecksum([0xf0, 0x0f])).toBe(0xff);
		});

		test('keeps an intermediate value of 0xFF', () => {
			expect(Messages.getChecksum([0xf0, 0x0f, 0x01])).toBe(0xfe);
		});
	});

	describe('buildMessage', () => {
		test('FE-C target power of 116W on channel 3', () => {
			const message = Messages.acknowledgedData([3, 0x31, 0xff, 0xff, 0xff, 0xff, 0xff, 0xd0, 0x01]);

			expect(message.toString('hex')).toBe('a4094f0331ffffffffffd001fe');
		});

		test('channel ID of device 8 on channel 7', () => {
			const message = Messages.setDevice(7, 8, 17, 0);

			expect(message.toString('hex')).toBe('a405510708001100ee');
		});

		test('FE-C target power on all channels', () => {
			const invalid: string[] = [];

			for (let channel = 0; channel < 8; channel++) {
				for (let watts = 0; watts <= 1000; watts++) {
					const value = watts * 4;
					const message = Messages.acknowledgedData([channel, 0x31, 0xff, 0xff, 0xff, 0xff, 0xff, value & 0xff, value >> 8]);

					// a message including its checksum XORs to zero
					if (xor(message) !== 0)
						invalid.push(`channel ${channel}: ${watts}W`);
				}
			}

			expect(invalid).toEqual([]);
		});
	});
});
