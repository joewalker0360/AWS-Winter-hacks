import { api } from './api';
import { isMockAuthMode } from './authService';
import { mockEmergencyStore } from './mocks/mockEmergencies';
import { assertPermission, canTransitionStatus, ForbiddenError } from '../utils/permissions';

export const assignmentService = {
  async listMine(user) {
    assertPermission(user, 'assignment:respond', 'Only active volunteer accounts may view assignments.');
    if (isMockAuthMode) {
      return mockEmergencyStore.listAssignmentsForVolunteer(user.id);
    }
    const { data } = await api.get('/volunteer/assignments');
    return data;
  },

  async respond(user, assignmentId, decision, reason = '') {
    assertPermission(user, 'assignment:respond', 'You do not have permission to respond to assignments.');
    if (isMockAuthMode) {
      return mockEmergencyStore.respondForVolunteer(user.id, assignmentId, decision, reason);
    }
    const { data } = await api.post(`/volunteer/assignments/${encodeURIComponent(assignmentId)}/respond`, {
      decision,
      ...(reason ? { reason } : {}),
    });
    return data;
  },

  async updateStatus(user, assignmentId, fromStatus, toStatus, note = '') {
    assertPermission(user, 'assignment:update_status', 'You do not have permission to update assignment status.');
    if (!canTransitionStatus(user, fromStatus, toStatus)) {
      throw new ForbiddenError(`Role is not allowed to transition from ${fromStatus} to ${toStatus}.`);
    }
    if (isMockAuthMode) {
      return mockEmergencyStore.updateStatusForVolunteer(user.id, assignmentId, toStatus, note);
    }
    const { data } = await api.patch(`/volunteer/assignments/${encodeURIComponent(assignmentId)}/status`, {
      status: toStatus,
      ...(note ? { note } : {}),
    });
    return data;
  },

  async getHistory(user) {
    assertPermission(user, 'volunteer:history_read', 'You do not have permission to view volunteer history.');
    if (isMockAuthMode) {
      return mockEmergencyStore.listHistoryForVolunteer(user.id);
    }
    const { data } = await api.get('/volunteer/assignments/history');
    return data;
  },
};
