# REST API and database design
Base /api/v1. Successful JSON {data:...}; error {error:{message,...}}; 204 for deletes, binary exports. All private routes require JWT and active session. Project ownership and nested resource projectId are mandatory. Validate IDs and strict request bodies.

## Implemented MVP routes
/auth/register, /auth/login, /auth/refresh, /auth/logout (POST); /auth/me (GET); /health (GET).
/projects (GET, POST); /projects/:projectId (GET, PATCH, DELETE).
/projects/:projectId/characters, /locations, /notes (GET, POST); each /:entityId (GET, PATCH, DELETE); patch expectedVersion.
/projects/:projectId/chapters (GET, POST); /chapters/:chapterId (PATCH, DELETE); /chapters/:chapterId/scenes (GET, POST).
/projects/:projectId/scenes/:sceneId (GET, PATCH, DELETE); /content (PUT content, expectedContentVersion, operationId); /references (PUT expectedReferenceVersion and three linked ID arrays); /revisions (GET, POST); /continuity (POST consentToExternalProcessing).
/projects/:projectId/export?format=pdf|docx (GET).
Planned documents, dashboard and analysis history routes are specified in their design files.

## Data
users: name,email unique,passwordHash. sessions: userId,tokenHash unique,expiresAt TTL,revokedAt. projects: ownerId,title,description,deletedAt. chapters: projectId,title,order. scenes: projectId,chapterId,title,order,content,wordCount,contentVersion,referenceVersion,lastOperationId,lastOperationDigest,linkedCharacterIds,linkedLocationIds,linkedNoteIds. characters: projectId,name,age,appearance,personality,relationships,notes,version. locations: projectId,name,region,description,culture,notes,version. worldbuilding_entries: projectId,title,category,content,isCanon,version. scene_revisions: projectId,sceneId,content,contentVersion. ai_usage: userId,day,count unique pair.
Native ObjectIds and timestamps. Index ownership, projectId, chapter/order, scene revision date. Soft deletion currently retains data. Future transactional permanent cleanup and reference coordination required.
