import * as path from 'path';
import * as os from 'os';
import * as fs from 'fs';
import { execSync } from 'child_process';
import { ExtensionContext } from 'vscode';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions
} from 'vscode-languageclient/node';

let client: LanguageClient;

export function activate(context: ExtensionContext) { // 'context' is defined here!
    const isWindows = os.platform() === 'win32';
    
    // We use context.asAbsolutePath to find where the extension is installed
    const serverDir = context.asAbsolutePath('server');
    const venvDir = path.join(serverDir, '.venv');
    
    const pythonExecutable = isWindows 
        ? path.join(venvDir, 'Scripts', 'python.exe')
        : path.join(venvDir, 'bin', 'python');

    // --- AUTO-PROVISIONING LOGIC ---
    if (!fs.existsSync(pythonExecutable)) {
        console.log("Coconut LSP: First run detected. Setting up virtual environment...");
        try {
            // Use the system python to create the venv
            const bootPython = isWindows ? 'python' : 'python3';
            execSync(`${bootPython} -m venv ${venvDir}`);
            
            // Use the venv's pip to install the requirements
            const pipPath = isWindows ? path.join(venvDir, 'Scripts', 'pip') : path.join(venvDir, 'bin', 'pip');
            execSync(`${pipPath} install pygls jedi coconut`);
            
            console.log("Coconut LSP: Setup complete.");
        } catch (error) {
            console.error("Coconut LSP: Failed to setup venv", error);
        }
    }

    const serverScript = context.asAbsolutePath(path.join('server', 'server.py'));

    let serverOptions: ServerOptions = {
        run: { command: pythonExecutable, args: [serverScript] },
        debug: { command: pythonExecutable, args: [serverScript] }
    };

    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ scheme: 'file', language: 'coconut' }],
    };

    client = new LanguageClient(
        'coconutLsp',
        'Coconut Language Server',
        serverOptions,
        clientOptions
    );

    client.start();
}

export function deactivate(): Thenable<void> | undefined {
    if (!client) { return undefined; }
    return client.stop();
}