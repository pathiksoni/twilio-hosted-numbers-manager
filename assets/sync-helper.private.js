/**
 * Twilio Sync helper functions
 */

/**
 * Get or create Sync service client
 */
function getSyncClient(context, twilioClient) {
  const syncServiceSid = context.SYNC_SERVICE_SID;

  if (!syncServiceSid) {
    throw new Error('SYNC_SERVICE_SID not configured');
  }

  return twilioClient.sync.v1.services(syncServiceSid);
}

/**
 * Get or create a Sync Document
 */
async function getOrCreateDocument(syncService, documentName, initialData = {}) {
  try {
    const document = await syncService.documents(documentName).fetch();
    return document;
  } catch (error) {
    if (error.code === 20404) {
      // Document doesn't exist, create it
      const newDocument = await syncService.documents.create({
        uniqueName: documentName,
        data: initialData
      });
      return newDocument;
    }
    throw error;
  }
}

/**
 * Update Sync Document
 */
async function updateDocument(syncService, documentName, data) {
  try {
    const document = await syncService.documents(documentName).update({
      data
    });
    return document;
  } catch (error) {
    throw new Error(`Failed to update document ${documentName}: ${error.message}`);
  }
}

/**
 * Get document data
 */
async function getDocumentData(syncService, documentName) {
  try {
    const document = await syncService.documents(documentName).fetch();
    return document.data;
  } catch (error) {
    if (error.code === 20404) {
      return null;
    }
    throw error;
  }
}

/**
 * Delete a Sync Document
 */
async function deleteDocument(syncService, documentName) {
  try {
    await syncService.documents(documentName).remove();
    return true;
  } catch (error) {
    if (error.code === 20404) {
      return false; // Already deleted
    }
    throw error;
  }
}

/**
 * Get or create a Sync Map
 */
async function getOrCreateMap(syncService, mapName) {
  try {
    const map = await syncService.syncMaps(mapName).fetch();
    return map;
  } catch (error) {
    if (error.code === 20404) {
      const newMap = await syncService.syncMaps.create({
        uniqueName: mapName
      });
      return newMap;
    }
    throw error;
  }
}

/**
 * Set Sync Map item
 */
async function setMapItem(syncService, mapName, key, data) {
  try {
    // Try to update first
    const item = await syncService
      .syncMaps(mapName)
      .syncMapItems(key)
      .update({ data });
    return item;
  } catch (error) {
    if (error.code === 20404) {
      // Item doesn't exist, create it
      const newItem = await syncService
        .syncMaps(mapName)
        .syncMapItems
        .create({ key, data });
      return newItem;
    }
    throw error;
  }
}

/**
 * Get Sync Map item
 */
async function getMapItem(syncService, mapName, key) {
  try {
    const item = await syncService
      .syncMaps(mapName)
      .syncMapItems(key)
      .fetch();
    return item.data;
  } catch (error) {
    if (error.code === 20404) {
      return null;
    }
    throw error;
  }
}

/**
 * Delete Sync Map item
 */
async function deleteMapItem(syncService, mapName, key) {
  try {
    await syncService
      .syncMaps(mapName)
      .syncMapItems(key)
      .remove();
    return true;
  } catch (error) {
    if (error.code === 20404) {
      return false;
    }
    throw error;
  }
}

/**
 * List all items in a Sync Map
 */
async function listMapItems(syncService, mapName) {
  try {
    const items = await syncService
      .syncMaps(mapName)
      .syncMapItems
      .list({ limit: 1000 });

    return items.map(item => ({
      key: item.key,
      data: item.data
    }));
  } catch (error) {
    if (error.code === 20404) {
      return [];
    }
    throw error;
  }
}

/**
 * Add item to Sync List
 */
async function addToList(syncService, listName, data) {
  try {
    // Ensure list exists
    await getOrCreateList(syncService, listName);

    const item = await syncService
      .syncLists(listName)
      .syncListItems
      .create({ data });
    return item;
  } catch (error) {
    throw new Error(`Failed to add to list ${listName}: ${error.message}`);
  }
}

/**
 * Get or create a Sync List
 */
async function getOrCreateList(syncService, listName) {
  try {
    const list = await syncService.syncLists(listName).fetch();
    return list;
  } catch (error) {
    if (error.code === 20404) {
      const newList = await syncService.syncLists.create({
        uniqueName: listName
      });
      return newList;
    }
    throw error;
  }
}

/**
 * List items from Sync List
 */
async function listItems(syncService, listName) {
  try {
    const items = await syncService
      .syncLists(listName)
      .syncListItems
      .list({ limit: 1000 });

    return items.map(item => ({
      index: item.index,
      data: item.data
    }));
  } catch (error) {
    if (error.code === 20404) {
      return [];
    }
    throw error;
  }
}

/**
 * Remove item from Sync List
 */
async function removeFromList(syncService, listName, index) {
  try {
    await syncService
      .syncLists(listName)
      .syncListItems(index)
      .remove();
    return true;
  } catch (error) {
    if (error.code === 20404) {
      return false;
    }
    throw error;
  }
}

/**
 * Initialize order state in Sync
 */
async function initializeOrderState(syncService, orderId, orderData) {
  const documentName = `order-${orderId}`;

  const initialState = {
    orderId,
    status: orderData.status || 'pending-loa',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    phoneNumbers: orderData.phoneNumbers || [],
    config: orderData.config || {},
    workflowStatus: 'tracking',
    errors: [],
    attempts: 0
  };

  await getOrCreateDocument(syncService, documentName, initialState);

  // Add to active orders list
  await addToList(syncService, 'active-orders', { orderId, status: 'tracking' });

  return initialState;
}

/**
 * Update order state
 */
async function updateOrderState(syncService, orderId, updates) {
  const documentName = `order-${orderId}`;

  const currentData = await getDocumentData(syncService, documentName);

  if (!currentData) {
    throw new Error(`Order ${orderId} not found in Sync`);
  }

  const updatedData = {
    ...currentData,
    ...updates,
    updatedAt: new Date().toISOString()
  };

  await updateDocument(syncService, documentName, updatedData);

  return updatedData;
}

module.exports = {
  getSyncClient,
  getOrCreateDocument,
  updateDocument,
  getDocumentData,
  deleteDocument,
  getOrCreateMap,
  setMapItem,
  getMapItem,
  deleteMapItem,
  listMapItems,
  addToList,
  getOrCreateList,
  listItems,
  removeFromList,
  initializeOrderState,
  updateOrderState
};
