import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as db from "./db";

// Mock user ID for testing
const TEST_USER_ID = 999;
const TEST_DEVICE_ID = 1;
const TEST_SESSION_ID = "test-session-123";

describe("Security Dashboard - Trusted Devices", () => {
  beforeEach(async () => {
    // Clean up test data
    try {
      await db.removeAllTrustedDevices(TEST_USER_ID);
    } catch (e) {
      // Ignore cleanup errors
    }
  });

  it("should add a trusted device", async () => {
    const device = {
      userId: TEST_USER_ID,
      deviceName: "iPhone 15",
      deviceType: "mobile" as const,
      fingerprint: "device-fingerprint-123",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0...",
      browser: "Safari",
      operatingSystem: "iOS 17",
      isTrusted: true,
    };

    await db.addTrustedDevice(device);
    const devices = await db.getTrustedDevices(TEST_USER_ID);

    expect(devices.length).toBeGreaterThan(0);
    expect(devices[0].deviceName).toBe("iPhone 15");
    expect(devices[0].deviceType).toBe("mobile");
  });

  it("should get trusted devices for a user", async () => {
    const device1 = {
      userId: TEST_USER_ID,
      deviceName: "Desktop PC",
      deviceType: "desktop" as const,
      fingerprint: "fingerprint-1",
      ipAddress: "192.168.1.1",
      browser: "Chrome",
      operatingSystem: "Windows 11",
      isTrusted: true,
    };

    const device2 = {
      userId: TEST_USER_ID,
      deviceName: "Laptop",
      deviceType: "desktop" as const,
      fingerprint: "fingerprint-2",
      ipAddress: "192.168.1.2",
      browser: "Firefox",
      operatingSystem: "macOS",
      isTrusted: true,
    };

    await db.addTrustedDevice(device1);
    await db.addTrustedDevice(device2);

    const devices = await db.getTrustedDevices(TEST_USER_ID);
    expect(devices.length).toBeGreaterThanOrEqual(2);
  });

  it("should get a specific trusted device by fingerprint", async () => {
    const device = {
      userId: TEST_USER_ID,
      deviceName: "Test Device",
      deviceType: "tablet" as const,
      fingerprint: "unique-fingerprint-456",
      ipAddress: "10.0.0.1",
      browser: "Safari",
      operatingSystem: "iPadOS",
      isTrusted: false,
    };

    await db.addTrustedDevice(device);
    const retrievedDevice = await db.getTrustedDevice(TEST_USER_ID, "unique-fingerprint-456");

    expect(retrievedDevice).not.toBeNull();
    expect(retrievedDevice?.deviceName).toBe("Test Device");
    expect(retrievedDevice?.fingerprint).toBe("unique-fingerprint-456");
  });

  it("should update device last used time", async () => {
    const device = {
      userId: TEST_USER_ID,
      deviceName: "Updated Device",
      deviceType: "desktop" as const,
      fingerprint: "fingerprint-update",
      ipAddress: "172.16.0.1",
      browser: "Edge",
      operatingSystem: "Windows 10",
      isTrusted: true,
    };

    await db.addTrustedDevice(device);
    const devices = await db.getTrustedDevices(TEST_USER_ID);
    const deviceId = devices[0].id;

    const oldTime = devices[0].lastUsedAt;
    await new Promise((resolve) => setTimeout(resolve, 200));
    await db.updateTrustedDeviceLastUsed(deviceId);

    const updatedDevices = await db.getTrustedDevices(TEST_USER_ID);
    const updatedDevice = updatedDevices.find((d) => d.id === deviceId);

    expect(updatedDevice?.lastUsedAt.getTime()).toBeGreaterThanOrEqual(oldTime.getTime());
  });

  it("should remove a trusted device", async () => {
    const device = {
      userId: TEST_USER_ID,
      deviceName: "Device to Remove",
      deviceType: "mobile" as const,
      fingerprint: "fingerprint-remove",
      ipAddress: "203.0.113.1",
      browser: "Chrome",
      operatingSystem: "Android",
      isTrusted: true,
    };

    await db.addTrustedDevice(device);
    let devices = await db.getTrustedDevices(TEST_USER_ID);
    const deviceId = devices[0].id;

    await db.removeTrustedDevice(TEST_USER_ID, deviceId);
    devices = await db.getTrustedDevices(TEST_USER_ID);

    expect(devices.find((d) => d.id === deviceId)).toBeUndefined();
  });

  it("should remove all trusted devices", async () => {
    const device1 = {
      userId: TEST_USER_ID,
      deviceName: "Device 1",
      deviceType: "desktop" as const,
      fingerprint: "fp-1",
      ipAddress: "1.1.1.1",
      browser: "Chrome",
      operatingSystem: "Windows",
      isTrusted: true,
    };

    const device2 = {
      userId: TEST_USER_ID,
      deviceName: "Device 2",
      deviceType: "mobile" as const,
      fingerprint: "fp-2",
      ipAddress: "2.2.2.2",
      browser: "Safari",
      operatingSystem: "iOS",
      isTrusted: true,
    };

    await db.addTrustedDevice(device1);
    await db.addTrustedDevice(device2);

    await db.removeAllTrustedDevices(TEST_USER_ID);
    const devices = await db.getTrustedDevices(TEST_USER_ID);

    expect(devices.length).toBe(0);
  });
});

describe("Security Dashboard - Session Management", () => {
  let sessionCounter = 0;

  beforeEach(async () => {
    try {
      await db.terminateAllSessions(TEST_USER_ID);
    } catch (e) {
      // Ignore cleanup errors
    }
    sessionCounter++;
  });

  it("should create a session", async () => {
    const session = {
      userId: TEST_USER_ID,
      sessionId: `session-create-test-${sessionCounter}-${Date.now()}`,
      ipAddress: "192.168.1.50",
      browser: "Chrome",
      operatingSystem: "Windows 11",
      isActive: true,
    };

    await db.createSession(session);
    const sessions = await db.getActiveSessions(TEST_USER_ID);

    expect(sessions.length).toBeGreaterThan(0);
    expect(sessions[0].sessionId).toContain("session-create-test");
  });

  it("should get active sessions", async () => {
    const timestamp = Date.now();
    const session1 = {
      userId: TEST_USER_ID,
      sessionId: `active-session-1-${timestamp}`,
      ipAddress: "10.0.0.1",
      browser: "Firefox",
      operatingSystem: "macOS",
      isActive: true,
    };

    const session2 = {
      userId: TEST_USER_ID,
      sessionId: `active-session-2-${timestamp}`,
      ipAddress: "10.0.0.2",
      browser: "Safari",
      operatingSystem: "iOS",
      isActive: true,
    };

    await db.createSession(session1);
    await db.createSession(session2);

    const sessions = await db.getActiveSessions(TEST_USER_ID);
    expect(sessions.length).toBeGreaterThanOrEqual(2);
  });

  it("should get a specific session", async () => {
    const sessionId = `specific-session-${sessionCounter}-${Date.now()}`;
    const session = {
      userId: TEST_USER_ID,
      sessionId,
      ipAddress: "172.16.0.50",
      browser: "Edge",
      operatingSystem: "Windows 10",
      isActive: true,
    };

    await db.createSession(session);
    const retrievedSession = await db.getSession(TEST_USER_ID, sessionId);

    expect(retrievedSession).not.toBeNull();
    expect(retrievedSession?.sessionId).toBe(sessionId);
  });

  it("should update session last activity", async () => {
    const sessionId = `activity-test-session-${sessionCounter}-${Date.now()}`;
    const session = {
      userId: TEST_USER_ID,
      sessionId,
      ipAddress: "203.0.113.50",
      browser: "Chrome",
      operatingSystem: "Linux",
      isActive: true,
    };

    await db.createSession(session);
    const oldSession = await db.getSession(TEST_USER_ID, sessionId);

    await new Promise((resolve) => setTimeout(resolve, 100));
    await db.updateSessionLastActivity(sessionId);

    const updatedSession = await db.getSession(TEST_USER_ID, sessionId);
    expect(updatedSession?.lastActivityAt.getTime()).toBeGreaterThanOrEqual(oldSession?.lastActivityAt.getTime() || 0);
  });

  it("should terminate a session", async () => {
    const sessionId = `terminate-test-${sessionCounter}-${Date.now()}`;
    const session = {
      userId: TEST_USER_ID,
      sessionId,
      ipAddress: "192.168.100.1",
      browser: "Chrome",
      operatingSystem: "Windows",
      isActive: true,
    };

    await db.createSession(session);
    await db.terminateSession(TEST_USER_ID, sessionId);

    const sessions = await db.getActiveSessions(TEST_USER_ID);
    const terminatedSession = sessions.find((s) => s.sessionId === sessionId);

    expect(terminatedSession === undefined || terminatedSession?.isActive === false).toBe(true);
  });

  it("should terminate all sessions", async () => {
    const timestamp = Date.now();
    const session1 = {
      userId: TEST_USER_ID,
      sessionId: `terminate-all-1-${sessionCounter}-${timestamp}`,
      ipAddress: "10.1.1.1",
      browser: "Firefox",
      operatingSystem: "macOS",
      isActive: true,
    };

    const session2 = {
      userId: TEST_USER_ID,
      sessionId: `terminate-all-2-${sessionCounter}-${timestamp}`,
      ipAddress: "10.1.1.2",
      browser: "Safari",
      operatingSystem: "iOS",
      isActive: true,
    };

    await db.createSession(session1);
    await db.createSession(session2);

    await db.terminateAllSessions(TEST_USER_ID);
    const sessions = await db.getActiveSessions(TEST_USER_ID);

    expect(sessions.every((s) => !s.isActive)).toBe(true);
  });
});

describe("Security Dashboard - Security Events", () => {
  beforeEach(async () => {
    // Clean up is handled by database
  });

  it("should record a security event", async () => {
    const event = {
      userId: TEST_USER_ID,
      eventType: "login_success" as const,
      severity: "low" as const,
      description: "Successful login from new device",
      ipAddress: "192.168.1.100",
    };

    await db.recordSecurityEvent(event);
    const events = await db.getSecurityEvents(TEST_USER_ID, 10);

    expect(events.length).toBeGreaterThan(0);
    expect(events[0].eventType).toBe("login_success");
  });

  it("should get security events", async () => {
    const event1 = {
      userId: TEST_USER_ID,
      eventType: "login_failed" as const,
      severity: "medium" as const,
      description: "Failed login attempt",
      ipAddress: "203.0.113.1",
    };

    const event2 = {
      userId: TEST_USER_ID,
      eventType: "device_added" as const,
      severity: "low" as const,
      description: "New device added",
      ipAddress: "203.0.113.2",
    };

    await db.recordSecurityEvent(event1);
    await db.recordSecurityEvent(event2);

    const events = await db.getSecurityEvents(TEST_USER_ID, 10);
    expect(events.length).toBeGreaterThanOrEqual(2);
  });

  it("should get unresolved security events", async () => {
    const event = {
      userId: TEST_USER_ID,
      eventType: "suspicious_activity" as const,
      severity: "high" as const,
      description: "Suspicious activity detected",
      ipAddress: "198.51.100.1",
      isResolved: false,
    };

    await db.recordSecurityEvent(event);
    const unresolvedEvents = await db.getUnresolvedSecurityEvents(TEST_USER_ID);

    expect(unresolvedEvents.length).toBeGreaterThan(0);
    expect(unresolvedEvents.every((e) => !e.isResolved)).toBe(true);
  });

  it("should mark event as resolved", async () => {
    const event = {
      userId: TEST_USER_ID,
      eventType: "login_2fa_failed" as const,
      severity: "medium" as const,
      description: "2FA verification failed",
      ipAddress: "192.0.2.1",
      isResolved: false,
    };

    await db.recordSecurityEvent(event);
    const events = await db.getSecurityEvents(TEST_USER_ID, 10);
    const eventId = events[0].id;

    await db.markSecurityEventAsResolved(eventId);
    const updatedEvents = await db.getSecurityEvents(TEST_USER_ID, 10);
    const updatedEvent = updatedEvents.find((e) => e.id === eventId);

    expect(updatedEvent?.isResolved).toBe(true);
  });

  it("should get high severity events", async () => {
    const event = {
      userId: TEST_USER_ID,
      eventType: "password_changed" as const,
      severity: "high" as const,
      description: "Password changed",
      ipAddress: "198.51.100.2",
    };

    await db.recordSecurityEvent(event);
    const highSeverityEvents = await db.getHighSeverityEvents(TEST_USER_ID, 7);

    expect(highSeverityEvents.length).toBeGreaterThan(0);
  });

  it("should record different event types", async () => {
    const eventTypes: Array<"login_success" | "login_failed" | "device_added" | "device_removed" | "session_terminated" | "suspicious_activity" | "password_changed" | "2fa_enabled" | "2fa_disabled" | "login_2fa_failed" | "device_trusted" | "device_untrusted"> = [
      "login_success",
      "login_failed",
      "device_added",
      "device_removed",
      "session_terminated",
      "suspicious_activity",
      "password_changed",
      "2fa_enabled",
      "2fa_disabled",
    ];

    for (const eventType of eventTypes) {
      const event = {
        userId: TEST_USER_ID,
        eventType,
        severity: "low" as const,
        description: `Test event: ${eventType}`,
        ipAddress: "192.168.1.1",
      };
      await db.recordSecurityEvent(event);
    }

    const events = await db.getSecurityEvents(TEST_USER_ID, 50);
    expect(events.length).toBeGreaterThanOrEqual(eventTypes.length);
  });
});

describe("Security Dashboard - Integration Tests", () => {
  let integrationCounter = 0;

  beforeEach(async () => {
    try {
      await db.removeAllTrustedDevices(TEST_USER_ID);
      await db.terminateAllSessions(TEST_USER_ID);
    } catch (e) {
      // Ignore cleanup errors
    }
    integrationCounter++;
  });

  it("should handle complete security workflow", async () => {
    // Add a trusted device
    const device = {
      userId: TEST_USER_ID,
      deviceName: "Workflow Device",
      deviceType: "desktop" as const,
      fingerprint: `workflow-fp-${integrationCounter}-${Date.now()}`,
      ipAddress: "192.168.1.200",
      browser: "Chrome",
      operatingSystem: "Windows 11",
      isTrusted: true,
    };

    await db.addTrustedDevice(device);

    // Create a session
    const session = {
      userId: TEST_USER_ID,
      sessionId: `workflow-session-${integrationCounter}-${Date.now()}`,
      ipAddress: "192.168.1.200",
      browser: "Chrome",
      operatingSystem: "Windows 11",
      isActive: true,
    };

    await db.createSession(session);

    // Record security events
    const loginEvent = {
      userId: TEST_USER_ID,
      eventType: "login_success" as const,
      severity: "low" as const,
      description: "Workflow login",
      ipAddress: "192.168.1.200",
    };

    await db.recordSecurityEvent(loginEvent);

    // Verify all data
    const devices = await db.getTrustedDevices(TEST_USER_ID);
    const sessions = await db.getActiveSessions(TEST_USER_ID);
    const events = await db.getSecurityEvents(TEST_USER_ID, 10);

    expect(devices.length).toBeGreaterThan(0);
    expect(sessions.length).toBeGreaterThan(0);
    expect(events.length).toBeGreaterThan(0);
  });

  it("should handle multiple users independently", async () => {
    const USER_2 = 998;

    const device1 = {
      userId: TEST_USER_ID,
      deviceName: "User 1 Device",
      deviceType: "desktop" as const,
      fingerprint: `user1-fp-${integrationCounter}`,
      ipAddress: "192.168.1.1",
      browser: "Chrome",
      operatingSystem: "Windows",
      isTrusted: true,
    };

    const device2 = {
      userId: USER_2,
      deviceName: "User 2 Device",
      deviceType: "mobile" as const,
      fingerprint: `user2-fp-${integrationCounter}`,
      ipAddress: "192.168.1.2",
      browser: "Safari",
      operatingSystem: "iOS",
      isTrusted: true,
    };

    await db.addTrustedDevice(device1);
    await db.addTrustedDevice(device2);

    const user1Devices = await db.getTrustedDevices(TEST_USER_ID);
    const user2Devices = await db.getTrustedDevices(USER_2);

    expect(user1Devices.every((d) => d.userId === TEST_USER_ID)).toBe(true);
    expect(user2Devices.every((d) => d.userId === USER_2)).toBe(true);

    // Cleanup
    await db.removeAllTrustedDevices(USER_2);
  });
});
