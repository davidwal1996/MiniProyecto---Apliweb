import React, { useState } from "react";
import RolesModal from "./RolesModal";
import RolesInactive from "./RolesInactive";

import DocTypesModal from "./DocTypesModal";
import DocTypesInactive from "./DocTypesInactive";

import UsersMiniPanel from "./UsersMiniPanel";

export default function MenuCascada() {
  const [showUsers, setShowUsers] = useState(false);

  const [showRoles, setShowRoles] = useState(false);
  const [showRolesInactive, setShowRolesInactive] = useState(false);

  const [showDocs, setShowDocs] = useState(false);
  const [showDocsInactive, setShowDocsInactive] = useState(false);

  return (
    <div>
      <h4>Gestión del Sistema</h4>

      <div className="d-flex gap-3 mt-3">
        <button className="btn btn-primary" onClick={() => setShowUsers(true)}>
          Usuarios
        </button>

        <button className="btn btn-secondary" onClick={() => setShowRoles(true)}>
          Roles
        </button>

        <button className="btn btn-info" onClick={() => setShowDocs(true)}>
          Tipos de Documento
        </button>
      </div>

      {/* Panel lateral usuarios */}
      {showUsers && <UsersMiniPanel onClose={() => setShowUsers(false)} />}

      {/* ROLES */}
      {showRoles && (
        <RolesModal
          onClose={() => setShowRoles(false)}
          onShowInactive={() => {
            setShowRoles(false);
            setShowRolesInactive(true);
          }}
        />
      )}

      {showRolesInactive && (
        <RolesInactive onClose={() => setShowRolesInactive(false)} />
      )}

      {/* DOCTYPES */}
      {showDocs && (
        <DocTypesModal
          onClose={() => setShowDocs(false)}
          onShowInactive={() => {
            setShowDocs(false);
            setShowDocsInactive(true);
          }}
        />
      )}

      {showDocsInactive && (
        <DocTypesInactive onClose={() => setShowDocsInactive(false)} />
      )}
    </div>
  );
}


