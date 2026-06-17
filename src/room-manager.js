const crypto = require('crypto');

class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  generateRoomCode() {
    return crypto.randomInt(100000, 999999).toString();
  }

  createRoom() {
    let code;
    do {
      code = this.generateRoomCode();
    } while (this.rooms.has(code));

    this.rooms.set(code, {
      code,
      hostId: null,
      annotations: [],
      createdAt: Date.now()
    });

    return this.rooms.get(code);
  }

  getRoom(code) {
    return this.rooms.get(code) || null;
  }

  hasRoom(code) {
    return this.rooms.has(code);
  }

  deleteRoom(code) {
    this.rooms.delete(code);
  }

  setHost(code, clientId) {
    const room = this.rooms.get(code);
    if (room) {
      room.hostId = clientId;
    }
  }

  addAnnotation(code, annotation) {
    const room = this.rooms.get(code);
    if (room) {
      const existing = room.annotations.findIndex(a => a.id === annotation.id);
      if (existing >= 0) {
        room.annotations[existing] = { ...room.annotations[existing], ...annotation };
        return room.annotations[existing];
      } else {
        room.annotations.push(annotation);
        return annotation;
      }
    }
    return null;
  }

  updateAnnotationLock(code, annotationId, locked, clientId) {
    const room = this.rooms.get(code);
    if (!room) return { success: false, reason: '房间不存在' };

    const annotation = room.annotations.find(a => a.id === annotationId);
    if (!annotation) return { success: false, reason: '标注不存在' };

    if (clientId !== annotation.authorId && clientId !== room.hostId) {
      return { success: false, reason: '无权限操作此标注' };
    }

    annotation.locked = locked;
    return { success: true, annotation };
  }

  clearAnnotations(code, clientId) {
    const room = this.rooms.get(code);
    if (!room) return;

    if (clientId === room.hostId) {
      room.annotations = room.annotations.filter(a => a.locked);
    } else {
      room.annotations = room.annotations.filter(a => a.locked || a.authorId !== clientId);
    }
  }

  deleteAnnotation(code, annotationId, clientId) {
    const room = this.rooms.get(code);
    if (!room) return false;

    const annotation = room.annotations.find(a => a.id === annotationId);
    if (!annotation) return false;

    if (annotation.locked && clientId !== annotation.authorId && clientId !== room.hostId) {
      return false;
    }

    room.annotations = room.annotations.filter(a => a.id !== annotationId);
    return true;
  }

  getAnnotations(code) {
    const room = this.rooms.get(code);
    return room ? room.annotations : [];
  }
}

module.exports = RoomManager;
