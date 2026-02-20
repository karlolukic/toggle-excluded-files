const vscode = require('vscode');

const STATE_KEY = 'savedExcludePatterns';

function activate(context) {
    const disposable = vscode.commands.registerCommand('toggleExcludedFiles.toggle', async () => {
        try {
            const config = vscode.workspace.getConfiguration('files');
            const inspection = config.inspect('exclude');
            const userValue = inspection.globalValue;

            const hasUserExcludes = userValue && Object.keys(userValue).length > 0
                && Object.values(userValue).some(v => v === true);

            if (hasUserExcludes) {
                // Save current patterns, then clear
                await context.globalState.update(STATE_KEY, userValue);
                await config.update('exclude', {}, vscode.ConfigurationTarget.Global);
                vscode.window.setStatusBarMessage('$(eye) Excluded files: visible', 2000);
            } else {
                // Restore saved patterns
                const saved = context.globalState.get(STATE_KEY);
                if (saved && Object.keys(saved).length > 0) {
                    await config.update('exclude', saved, vscode.ConfigurationTarget.Global);
                    vscode.window.setStatusBarMessage('$(eye-closed) Excluded files: hidden', 2000);
                } else {
                    vscode.window.showWarningMessage('Toggle Excluded Files: No saved patterns to restore. Add patterns to files.exclude in settings first.');
                }
            }
        } catch (err) {
            vscode.window.showErrorMessage(`Toggle Excluded Files failed: ${err.message}`);
        }
    });

    context.subscriptions.push(disposable);
}

function deactivate() {}

module.exports = { activate, deactivate };
