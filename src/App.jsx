import { useState } from "react";
import "./App.css";
import FileItem from "./FileItem";

// Mock file system data
const mockFileSystem = {
  "/": {
    type: "folder",
    name: "Root",
    children: {
      Documents: {
        type: "folder",
        name: "Documents",
        children: {
          "resume.pdf": { type: "file", name: "resume.pdf", size: "2.5 MB" },
          "cover-letter.docx": {
            type: "file",
            name: "cover-letter.docx",
            size: "1.2 MB",
          },
          Projects: {
            type: "folder",
            name: "Projects",
            children: {
              "project1.txt": {
                type: "file",
                name: "project1.txt",
                size: "5 KB",
              },
              "project2.txt": {
                type: "file",
                name: "project2.txt",
                size: "8 KB",
              },
            },
          },
        },
      },
      Pictures: {
        type: "folder",
        name: "Pictures",
        children: {
          "vacation.jpg": {
            type: "file",
            name: "vacation.jpg",
            size: "3.2 MB",
          },
          "family.png": { type: "file", name: "family.png", size: "1.8 MB" },
          Screenshots: {
            type: "folder",
            name: "Screenshots",
            children: {
              "screen1.png": {
                type: "file",
                name: "screen1.png",
                size: "890 KB",
              },
              "screen2.png": {
                type: "file",
                name: "screen2.png",
                size: "1.1 MB",
              },
            },
          },
        },
      },
      Downloads: {
        type: "folder",
        name: "Downloads",
        children: {
          "setup.exe": { type: "file", name: "setup.exe", size: "45 MB" },
          "data.csv": { type: "file", name: "data.csv", size: "15 KB" },
        },
      },
      "readme.txt": { type: "file", name: "readme.txt", size: "2 KB" },
    },
  },
};

function App() {
  const [currentPath, setCurrentPath] = useState("/");
  const [history, setHistory] = useState(["/"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [fileSystem, setFileSystem] = useState(mockFileSystem);

  // Get current folder content
  const getCurrentFolder = () => {
    const pathParts =
      currentPath === "/" ? [] : currentPath.split("/").filter(Boolean);
    let current = fileSystem["/"];

    for (const part of pathParts) {
      if (current.children && current.children[part]) {
        current = current.children[part];
      }
    }

    return current;
  };

  // Move item (folder or file) functionality
  const moveFolder = (sourceItemName, targetFolderName, sourcePath) => {
    const newFileSystem = JSON.parse(JSON.stringify(fileSystem)); // Deep clone

    // Get source parent and remove the item from its current location
    const sourcePathParts =
      sourcePath === "/" ? [] : sourcePath.split("/").filter(Boolean);
    let sourceParent = newFileSystem["/"];

    for (const part of sourcePathParts) {
      if (sourceParent.children && sourceParent.children[part]) {
        sourceParent = sourceParent.children[part];
      }
    }

    // Store the item to move and remove it from source location
    const itemToMove = sourceParent.children[sourceItemName];
    if (!itemToMove) {
      console.error(`Item ${sourceItemName} not found in source location`);
      return;
    }
    delete sourceParent.children[sourceItemName];

    // Get target folder and add the moved item to it
    const targetPathParts =
      currentPath === "/" ? [] : currentPath.split("/").filter(Boolean);
    let targetParent = newFileSystem["/"];

    for (const part of targetPathParts) {
      if (targetParent.children && targetParent.children[part]) {
        targetParent = targetParent.children[part];
      }
    }

    // Find the target folder
    if (
      targetParent.children[targetFolderName] &&
      targetParent.children[targetFolderName].type === "folder" &&
      targetParent.children[targetFolderName].children
    ) {
      // Add the item to the target folder
      targetParent.children[targetFolderName].children[sourceItemName] = itemToMove;
    } else {
      console.error(`Target folder ${targetFolderName} not found or is not a folder`);
      // Restore the item to its original location if target not found
      sourceParent.children[sourceItemName] = itemToMove;
      return;
    }

    setFileSystem(newFileSystem);
  };

  // Navigate to a folder
  const navigateToFolder = (folderName) => {
    const newPath =
      currentPath === "/" ? `/${folderName}` : `${currentPath}/${folderName}`;

    // Add to history if it's a new navigation (not back/forward)
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newPath);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentPath(newPath);
  };

  // Go back in history
  const goBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setCurrentPath(history[newIndex]);
    }
  };

  // Go forward in history
  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setCurrentPath(history[newIndex]);
    }
  };

  // Handle double click on items
  const handleDoubleClick = (item) => {
    if (item.type === "folder") {
      navigateToFolder(item.name);
    }
  };

  const currentFolder = getCurrentFolder();
  const items = currentFolder.children
    ? Object.values(currentFolder.children)
    : [];

  // Get display path
  const getDisplayPath = () => {
    return currentPath === "/" ? "Root" : currentPath.replace("/", "Root/");
  };

  return (
    <div className="file-viewer">
      <div className="toolbar">
        <button
          onClick={goBack}
          disabled={historyIndex === 0}
          className="nav-button"
        >
          ← Back
        </button>
        <button
          onClick={goForward}
          disabled={historyIndex === history.length - 1}
          className="nav-button"
        >
          Forward →
        </button>
        <div className="current-path">{getDisplayPath()}</div>
      </div>

      <div className="file-list">
        {items.length === 0 ? (
          <div className="empty-folder">This folder is empty</div>
        ) : (
          items.map((item, index) => (
            <FileItem
              key={index}
              item={item}
              index={index}
              onDoubleClick={handleDoubleClick}
              onMoveFolder={moveFolder}
              currentPath={currentPath}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default App;
