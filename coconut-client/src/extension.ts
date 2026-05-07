import * as path from 'path';
import { ExtensionContext } from 'vscode';
import {
    LanguageClient,
    LanguageClientOptions,
    ServerOptions
} from 'vscode-languageclient/node';

let client: LanguageClient;

export function activate(context: ExtensionContext) {
    // 1. Find the Python executable inside the virtual environment we made earlier
    // __dirname is usually the 'out' folder, so we go up twice to reach the root coconut-lsp folder
    const pythonPath = path.join(__dirname, '..', '..', 'server', '.venv', 'Scripts', 'python.exe');
    
    // 2. Find your compiled server.py file
    const serverScript = path.join(__dirname, '..', '..', 'server', 'server.py');

    // 3. Tell VS Code how to start the server (run python.exe and pass server.py)
    const serverOptions: ServerOptions = {
        command: pythonPath,
        args: [serverScript]
    };

    // 4. Tell the client to activate on Coconut files!
    const clientOptions: LanguageClientOptions = {
        documentSelector: [{ scheme: 'file', language: 'coconut' }],
    };

    // 5. Create and start the client
    client = new LanguageClient(
        'coconutLsp',
        'Coconut Language Server',
        serverOptions,
        clientOptions
    );

    client.start();
}

export function deactivate(): Thenable<void> | undefined {
    if (!client) {
        return undefined;
    }
    return client.stop();
}